#include "GangLifeEngineSubsystem.h"

#include "Async/Async.h"
#include "Dom/JsonObject.h"
#include "Kismet/GameplayStatics.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "Serialization/JsonReader.h"
#include "Serialization/JsonSerializer.h"
#include "Serialization/JsonWriter.h"

THIRD_PARTY_INCLUDES_START
#include "quickjs.h"
THIRD_PARTY_INCLUDES_END

DEFINE_LOG_CATEGORY_STATIC(LogGangLife, Log, All);

namespace
{
	// The engine recurses deeply (world generation, migrations), so engine calls run on a thread with a big stack.
	constexpr uint32 EngineThreadStack = 64 * 1024 * 1024;
	constexpr size_t EngineJsStackLimit = 48 * 1024 * 1024;

	TSharedPtr<FJsonObject> ParseObject(const FString& Json)
	{
		TSharedPtr<FJsonObject> Obj;
		TSharedRef<TJsonReader<>> Reader = TJsonReaderFactory<>::Create(Json);
		if (!FJsonSerializer::Deserialize(Reader, Obj)) return nullptr;
		return Obj;
	}

	FString ErrorMessage(const TSharedPtr<FJsonObject>& Obj)
	{
		const TSharedPtr<FJsonObject>* Err = nullptr;
		if (Obj.IsValid() && Obj->TryGetObjectField(TEXT("error"), Err) && Err && Err->IsValid())
		{
			FString Msg;
			(*Err)->TryGetStringField(TEXT("message"), Msg);
			return Msg;
		}
		return FString();
	}

	FString JsValueToString(JSContext* Ctx, JSValueConst Value)
	{
		size_t Len = 0;
		const char* Str = JS_ToCStringLen(Ctx, &Len, Value);
		if (!Str) return FString();
		FString Out = FString(UTF8_TO_TCHAR(Str));
		JS_FreeCString(Ctx, Str);
		return Out;
	}

	FString TakeException(JSContext* Ctx)
	{
		JSValue Exc = JS_GetException(Ctx);
		FString Msg = JsValueToString(Ctx, Exc);
		JSValue Stack = JS_GetPropertyStr(Ctx, Exc, "stack");
		if (!JS_IsUndefined(Stack)) Msg += TEXT("\n") + JsValueToString(Ctx, Stack);
		JS_FreeValue(Ctx, Stack);
		JS_FreeValue(Ctx, Exc);
		return Msg;
	}

	FString MakeErrorJson(const FString& Code, const FString& Message)
	{
		FString Out;
		TSharedRef<TJsonWriter<>> Writer = TJsonWriterFactory<>::Create(&Out);
		Writer->WriteObjectStart();
		Writer->WriteValue(TEXT("ok"), false);
		Writer->WriteObjectStart(TEXT("error"));
		Writer->WriteValue(TEXT("code"), Code);
		Writer->WriteValue(TEXT("message"), Message);
		Writer->WriteObjectEnd();
		Writer->WriteObjectEnd();
		Writer->Close();
		return Out;
	}
}

void UGangLifeEngineSubsystem::Initialize(FSubsystemCollectionBase& Collection)
{
	Super::Initialize(Collection);
	FString Error;
	bBooted = Boot(Error);
	if (!bBooted)
	{
		LastError = Error;
		UE_LOG(LogGangLife, Error, TEXT("Gang Life engine failed to start: %s"), *Error);
	}
}

void UGangLifeEngineSubsystem::Deinitialize()
{
	if (Pending.IsValid()) Pending.Wait();
	{
		FScopeLock Lock(&EngineLock);
		if (Context) { JS_FreeContext(Context); Context = nullptr; }
		if (Runtime) { JS_FreeRuntime(Runtime); Runtime = nullptr; }
	}
	bBooted = false;
	bHasLife = false;
	Super::Deinitialize();
}

bool UGangLifeEngineSubsystem::Boot(FString& OutError)
{
	// The engine files: packaged builds stage them in Content/EngineJS; in the repo they live in engine/.
	const FString ContentDir = FPaths::Combine(FPaths::ProjectContentDir(), TEXT("EngineJS"));
	const FString RepoEngine = FPaths::ConvertRelativePathToFull(FPaths::Combine(FPaths::ProjectDir(), TEXT("../../engine")));
	TArray<TPair<FString, FString>> Candidates = {
		{ FPaths::Combine(ContentDir, TEXT("gang-life-engine.js")), FPaths::Combine(ContentDir, TEXT("host.js")) },
		{ FPaths::Combine(RepoEngine, TEXT("dist/gang-life-engine.js")), FPaths::Combine(RepoEngine, TEXT("host.js")) },
	};
	const TPair<FString, FString>* Found = Candidates.FindByPredicate([](const TPair<FString, FString>& C)
	{
		return FPaths::FileExists(C.Key) && FPaths::FileExists(C.Value);
	});
	if (!Found)
	{
		OutError = FString::Printf(TEXT("Engine files not found. Looked in %s and %s. Run python3 engine/build_engine.py."), *ContentDir, *RepoEngine);
		return false;
	}

	bool bOk = false;
	AsyncThread([this, Found, &OutError, &bOk]()
	{
		FScopeLock Lock(&EngineLock);
		Runtime = JS_NewRuntime();
		JS_SetMaxStackSize(Runtime, EngineJsStackLimit);
		Context = JS_NewContext(Runtime);
		bOk = EvalFile(Found->Key, OutError) && EvalFile(Found->Value, OutError);
	}, EngineThreadStack).Wait();
	if (!bOk) return false;

	TSharedPtr<FJsonObject> V = ParseObject(CallOnEngineThread(TEXT("version"), TEXT("{}")));
	if (V.IsValid()) V->TryGetStringField(TEXT("version"), EngineVersion);
	UE_LOG(LogGangLife, Log, TEXT("Gang Life engine %s running (QuickJS %s) from %s"), *EngineVersion, UTF8_TO_TCHAR(JS_GetVersion()), *Found->Key);
	return true;
}

bool UGangLifeEngineSubsystem::EvalFile(const FString& Path, FString& OutError)
{
	TArray<uint8> Bytes;
	if (!FFileHelper::LoadFileToArray(Bytes, *Path))
	{
		OutError = FString::Printf(TEXT("Could not read %s"), *Path);
		return false;
	}
	const int32 Len = Bytes.Num();
	Bytes.Add(0); // JS_Eval wants a terminated buffer
	FTCHARToUTF8 FileName(*FPaths::GetCleanFilename(Path));
	JS_UpdateStackTop(Runtime);
	JSValue Result = JS_Eval(Context, reinterpret_cast<const char*>(Bytes.GetData()), Len, FileName.Get(), JS_EVAL_TYPE_GLOBAL);
	if (JS_IsException(Result))
	{
		OutError = FString::Printf(TEXT("%s: %s"), *Path, *TakeException(Context));
		return false;
	}
	JS_FreeValue(Context, Result);
	return true;
}

FString UGangLifeEngineSubsystem::CallLocked(const FString& Method, const FString& ArgsJson)
{
	FScopeLock Lock(&EngineLock);
	if (!Context) return MakeErrorJson(TEXT("not_booted"), TEXT("The engine is not running."));
	JS_UpdateStackTop(Runtime);

	JSValue Global = JS_GetGlobalObject(Context);
	JSValue Host = JS_GetPropertyStr(Context, Global, "GangLifeHost");
	JSValue Fn = JS_GetPropertyStr(Context, Host, "call");
	FTCHARToUTF8 M(*Method);
	FTCHARToUTF8 A(*ArgsJson);
	JSValue Args[2] = { JS_NewStringLen(Context, M.Get(), M.Length()), JS_NewStringLen(Context, A.Get(), A.Length()) };
	JSValue Result = JS_Call(Context, Fn, Host, 2, Args);

	FString Out = JS_IsException(Result) ? MakeErrorJson(TEXT("exception"), TakeException(Context)) : JsValueToString(Context, Result);
	JS_FreeValue(Context, Result);
	JS_FreeValue(Context, Args[0]);
	JS_FreeValue(Context, Args[1]);
	JS_FreeValue(Context, Fn);
	JS_FreeValue(Context, Host);
	JS_FreeValue(Context, Global);
	return Out;
}

FString UGangLifeEngineSubsystem::CallOnEngineThread(const FString& Method, const FString& ArgsJson)
{
	return AsyncThread([this, Method, ArgsJson]() { return CallLocked(Method, ArgsJson); }, EngineThreadStack).Get();
}

FString UGangLifeEngineSubsystem::Call(const FString& Method, const FString& ArgsJson)
{
	if (!bBooted) return MakeErrorJson(TEXT("not_booted"), LastError);
	return CallOnEngineThread(Method, ArgsJson.IsEmpty() ? TEXT("{}") : ArgsJson);
}

void UGangLifeEngineSubsystem::StartStreetLife(int32 Seed)
{
	if (!bBooted)
	{
		OnLifeReady.Broadcast(false, LastError);
		return;
	}
	if (bBusy) return;
	bBusy = true;
	const FString Args = FString::Printf(TEXT("{\"seed\":%d}"), Seed);
	TWeakObjectPtr<UGangLifeEngineSubsystem> Weak(this);
	Pending = AsyncThread([this, Weak, Args]()
	{
		const FString Result = CallLocked(TEXT("streetStart"), Args);
		AsyncTask(ENamedThreads::GameThread, [Weak, Result]()
		{
			UGangLifeEngineSubsystem* Self = Weak.Get();
			if (!Self) return;
			Self->bBusy = false;
			TSharedPtr<FJsonObject> Obj = ParseObject(Result);
			bool bOk = false;
			if (Obj.IsValid()) Obj->TryGetBoolField(TEXT("ok"), bOk);
			FString Error = bOk ? FString() : ErrorMessage(Obj);
			if (bOk)
			{
				Self->bHasLife = true;
				Self->RefreshHud();
			}
			else
			{
				Self->LastError = Error;
				UE_LOG(LogGangLife, Error, TEXT("Street start failed: %s"), *Error);
			}
			Self->OnLifeReady.Broadcast(bOk, Error);
			if (bOk) Self->OnLifeChanged.Broadcast();
		});
	}, EngineThreadStack);
}

bool UGangLifeEngineSubsystem::HandleChange(const FString& ResultJson, FString& OutMessage)
{
	TSharedPtr<FJsonObject> Obj = ParseObject(ResultJson);
	bool bOk = false;
	if (Obj.IsValid()) Obj->TryGetBoolField(TEXT("ok"), bOk);
	if (bOk)
	{
		OutMessage.Empty();
		Obj->TryGetStringField(TEXT("text"), OutMessage);
		RefreshHud();
		OnLifeChanged.Broadcast();
	}
	else
	{
		OutMessage = ErrorMessage(Obj);
		if (OutMessage.IsEmpty()) OutMessage = ResultJson;
	}
	return bOk;
}

bool UGangLifeEngineSubsystem::AdvanceWeek(FString& OutMessage)
{
	if (!bHasLife || bBusy) { OutMessage = TEXT("No life is running yet."); return false; }
	return HandleChange(Call(TEXT("advanceWeek"), TEXT("{}")), OutMessage);
}

bool UGangLifeEngineSubsystem::RunChange(const FString& Method, const FString& ArgsJson, FString& OutMessage)
{
	if (!bHasLife || bBusy) { OutMessage = TEXT("No life is running yet."); return false; }
	return HandleChange(Call(Method, ArgsJson), OutMessage);
}

bool UGangLifeEngineSubsystem::ReportStreetEvent(const FString& Event, const FString& DataJson, FString& OutMessage)
{
	if (!bHasLife || bBusy) { OutMessage = TEXT("No life is running yet."); return false; }
	TSharedPtr<FJsonObject> Data = ParseObject(DataJson.IsEmpty() ? TEXT("{}") : DataJson);
	if (!Data.IsValid()) { OutMessage = TEXT("Street event data is not valid JSON."); return false; }
	TSharedRef<FJsonObject> Args = MakeShared<FJsonObject>();
	Args->SetStringField(TEXT("event"), Event);
	Args->SetObjectField(TEXT("data"), Data);
	FString ArgsJson;
	TSharedRef<TJsonWriter<TCHAR, TCondensedJsonPrintPolicy<TCHAR>>> Writer = TJsonWriterFactory<TCHAR, TCondensedJsonPrintPolicy<TCHAR>>::Create(&ArgsJson);
	FJsonSerializer::Serialize(Args, Writer);
	return HandleChange(Call(TEXT("street"), ArgsJson), OutMessage);
}

void UGangLifeEngineSubsystem::RefreshHud()
{
	if (!bHasLife) return;
	TSharedPtr<FJsonObject> H = ParseObject(Call(TEXT("hud"), TEXT("{}")));
	if (!H.IsValid() || H->HasField(TEXT("error"))) return;
	FGangLifeStatus N;
	H->TryGetStringField(TEXT("name"), N.Name);
	H->TryGetNumberField(TEXT("age"), N.Age);
	H->TryGetBoolField(TEXT("alive"), N.bAlive);
	double CashValue = 0;
	if (H->TryGetNumberField(TEXT("cash"), CashValue)) N.Cash = static_cast<int64>(CashValue);
	H->TryGetNumberField(TEXT("heat"), N.Heat);
	H->TryGetNumberField(TEXT("year"), N.Year);
	H->TryGetNumberField(TEXT("week"), N.Week);
	H->TryGetStringField(TEXT("month"), N.Month);
	H->TryGetNumberField(TEXT("jail"), N.Jail);
	H->TryGetStringField(TEXT("org"), N.Org);
	H->TryGetStringField(TEXT("orgName"), N.OrgName);
	H->TryGetNumberField(TEXT("rank"), N.Rank);
	H->TryGetStringField(TEXT("carrying"), N.Carrying);
	H->TryGetNumberField(TEXT("openCases"), N.OpenCases);
	H->TryGetBoolField(TEXT("decision"), N.bDecisionWaiting);
	const TArray<TSharedPtr<FJsonValue>>* Journal = nullptr;
	if (H->TryGetArrayField(TEXT("journal"), Journal))
	{
		for (const TSharedPtr<FJsonValue>& Entry : *Journal)
		{
			const TSharedPtr<FJsonObject>* E = nullptr;
			FString Text;
			if (Entry->TryGetObject(E) && E && (*E)->TryGetStringField(TEXT("text"), Text)) N.Journal.Add(Text);
		}
	}
	Hud = N;
}

bool UGangLifeEngineSubsystem::SaveLife(const FString& Slot)
{
	if (!bHasLife || bBusy) return false;
	TSharedPtr<FJsonObject> R = ParseObject(Call(TEXT("save"), TEXT("{}")));
	FString Text;
	if (!R.IsValid() || !R->TryGetStringField(TEXT("save"), Text)) return false;
	UGangLifeSave* Save = Cast<UGangLifeSave>(UGameplayStatics::CreateSaveGameObject(UGangLifeSave::StaticClass()));
	Save->LifeJson = Text;
	return UGameplayStatics::SaveGameToSlot(Save, Slot, 0);
}

bool UGangLifeEngineSubsystem::LoadLife(const FString& Slot)
{
	if (!bBooted || bBusy) return false;
	UGangLifeSave* Save = Cast<UGangLifeSave>(UGameplayStatics::LoadGameFromSlot(Slot, 0));
	if (!Save || Save->LifeJson.IsEmpty()) return false;
	TSharedRef<FJsonObject> Args = MakeShared<FJsonObject>();
	Args->SetStringField(TEXT("save"), Save->LifeJson);
	FString ArgsJson;
	TSharedRef<TJsonWriter<TCHAR, TCondensedJsonPrintPolicy<TCHAR>>> Writer = TJsonWriterFactory<TCHAR, TCondensedJsonPrintPolicy<TCHAR>>::Create(&ArgsJson);
	FJsonSerializer::Serialize(Args, Writer);
	TSharedPtr<FJsonObject> R = ParseObject(Call(TEXT("load"), ArgsJson));
	bool bOk = false;
	if (R.IsValid()) R->TryGetBoolField(TEXT("ok"), bOk);
	if (!bOk) { LastError = ErrorMessage(R); return false; }
	bHasLife = true;
	RefreshHud();
	OnLifeChanged.Broadcast();
	return true;
}
