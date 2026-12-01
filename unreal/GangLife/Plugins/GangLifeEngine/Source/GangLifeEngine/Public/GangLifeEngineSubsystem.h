#pragma once

#include "CoreMinimal.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "GameFramework/SaveGame.h"
#include "Async/Future.h"
#include <atomic>
#include "GangLifeEngineSubsystem.generated.h"

struct JSRuntime;
struct JSContext;

/** What the HUD shows. Every value comes from the engine. */
USTRUCT(BlueprintType)
struct GANGLIFEENGINE_API FGangLifeStatus
{
	GENERATED_BODY()

	UPROPERTY(BlueprintReadOnly, Category = "Gang Life") FString Name;
	UPROPERTY(BlueprintReadOnly, Category = "Gang Life") int32 Age = 0;
	UPROPERTY(BlueprintReadOnly, Category = "Gang Life") bool bAlive = true;
	UPROPERTY(BlueprintReadOnly, Category = "Gang Life") int64 Cash = 0;
	UPROPERTY(BlueprintReadOnly, Category = "Gang Life") int32 Heat = 0;
	UPROPERTY(BlueprintReadOnly, Category = "Gang Life") int32 Year = 0;
	UPROPERTY(BlueprintReadOnly, Category = "Gang Life") int32 Week = 0;
	UPROPERTY(BlueprintReadOnly, Category = "Gang Life") FString Month;
	UPROPERTY(BlueprintReadOnly, Category = "Gang Life") int32 Jail = 0;
	UPROPERTY(BlueprintReadOnly, Category = "Gang Life") FString Org;
	UPROPERTY(BlueprintReadOnly, Category = "Gang Life") FString OrgName;
	UPROPERTY(BlueprintReadOnly, Category = "Gang Life") int32 Rank = 0;
	UPROPERTY(BlueprintReadOnly, Category = "Gang Life") FString Carrying;
	UPROPERTY(BlueprintReadOnly, Category = "Gang Life") int32 OpenCases = 0;
	UPROPERTY(BlueprintReadOnly, Category = "Gang Life") bool bDecisionWaiting = false;
	UPROPERTY(BlueprintReadOnly, Category = "Gang Life") TArray<FString> Journal;
};

/** One saved life: the engine's own save text. */
UCLASS()
class GANGLIFEENGINE_API UGangLifeSave : public USaveGame
{
	GENERATED_BODY()
public:
	UPROPERTY() FString LifeJson;
};

DECLARE_DYNAMIC_MULTICAST_DELEGATE_TwoParams(FGangLifeReady, bool, bOk, const FString&, Error);
DECLARE_DYNAMIC_MULTICAST_DELEGATE(FGangLifeChanged);

/**
 * Owns the V0.9 engine for the whole game session. The engine (engine/dist/gang-life-engine.js plus
 * engine/host.js) runs in QuickJS and keeps the life state. Unreal never changes life state itself:
 * it calls the engine here and shows what comes back.
 */
UCLASS()
class GANGLIFEENGINE_API UGangLifeEngineSubsystem : public UGameInstanceSubsystem
{
	GENERATED_BODY()

public:
	virtual void Initialize(FSubsystemCollectionBase& Collection) override;
	virtual void Deinitialize() override;

	/** Raw call into the engine host: method name plus JSON arguments, JSON result. Waits if the engine is busy. */
	UFUNCTION(BlueprintCallable, Category = "Gang Life")
	FString Call(const FString& Method, const FString& ArgsJson);

	/** Starts a new life at 18 on the Bellmont block. Runs in the background; OnLifeReady fires when done. */
	UFUNCTION(BlueprintCallable, Category = "Gang Life")
	void StartStreetLife(int32 Seed);

	/** Moves the engine forward one week. Returns false with the engine's reason if it refuses. */
	UFUNCTION(BlueprintCallable, Category = "Gang Life")
	bool AdvanceWeek(FString& OutMessage);

	/** Reports something that happened on the street (shooting, fight, blockTaken, jobPaid, busted, shot, stoleCar). */
	UFUNCTION(BlueprintCallable, Category = "Gang Life")
	bool ReportStreetEvent(const FString& Event, const FString& DataJson, FString& OutMessage);

	/** Any engine change by host method name (runItem, choose, carry...). Refreshes the HUD when it goes through. */
	UFUNCTION(BlueprintCallable, Category = "Gang Life")
	bool RunChange(const FString& Method, const FString& ArgsJson, FString& OutMessage);

	UFUNCTION(BlueprintCallable, Category = "Gang Life")
	bool SaveLife(const FString& Slot);

	UFUNCTION(BlueprintCallable, Category = "Gang Life")
	bool LoadLife(const FString& Slot);

	UFUNCTION(BlueprintPure, Category = "Gang Life") bool IsBooted() const { return bBooted; }
	UFUNCTION(BlueprintPure, Category = "Gang Life") bool IsBusy() const { return bBusy; }
	UFUNCTION(BlueprintPure, Category = "Gang Life") bool HasLife() const { return bHasLife; }
	UFUNCTION(BlueprintPure, Category = "Gang Life") FGangLifeStatus GetHud() const { return Hud; }
	UFUNCTION(BlueprintPure, Category = "Gang Life") FString GetLastError() const { return LastError; }
	UFUNCTION(BlueprintPure, Category = "Gang Life") FString GetEngineVersion() const { return EngineVersion; }

	/** Re-reads the HUD numbers from the engine. Called after every change. */
	UFUNCTION(BlueprintCallable, Category = "Gang Life")
	void RefreshHud();

	UPROPERTY(BlueprintAssignable, Category = "Gang Life") FGangLifeReady OnLifeReady;
	UPROPERTY(BlueprintAssignable, Category = "Gang Life") FGangLifeChanged OnLifeChanged;

private:
	bool Boot(FString& OutError);
	bool EvalFile(const FString& Path, FString& OutError);
	/** Runs on a thread with a large stack; the engine recurses deeply. */
	FString CallOnEngineThread(const FString& Method, const FString& ArgsJson);
	FString CallLocked(const FString& Method, const FString& ArgsJson);
	/** Reads {ok, text, error} from an engine change; refreshes the HUD when it went through. */
	bool HandleChange(const FString& ResultJson, FString& OutMessage);

	JSRuntime* Runtime = nullptr;
	JSContext* Context = nullptr;
	FCriticalSection EngineLock;
	TFuture<void> Pending;
	bool bBooted = false;
	bool bHasLife = false;
	std::atomic<bool> bBusy{ false };
	FGangLifeStatus Hud;
	FString LastError;
	FString EngineVersion;
};
