#include "StreetDirector.h"

#include "Components/StaticMeshComponent.h"
#include "Dom/JsonObject.h"
#include "Engine/GameInstance.h"
#include "Engine/StaticMesh.h"
#include "Engine/World.h"
#include "EngineUtils.h"
#include "GameFramework/Character.h"
#include "GameFramework/PlayerController.h"
#include "GangLifeEngineSubsystem.h"
#include "GangLifeHUD.h"
#include "Kismet/GameplayStatics.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Serialization/JsonReader.h"
#include "Serialization/JsonSerializer.h"
#include "Serialization/JsonWriter.h"
#include "StreetPerson.h"
#include "UObject/ConstructorHelpers.h"

namespace
{
	constexpr int32 GpsMarkers = 36;
	const TCHAR* RookSpotName = TEXT("Rook Street block");
	const TCHAR* HomeSpotName = TEXT("the Bellmont Houses");

	FString ToJson(const TSharedRef<FJsonObject>& Obj)
	{
		FString Out;
		TSharedRef<TJsonWriter<TCHAR, TCondensedJsonPrintPolicy<TCHAR>>> W = TJsonWriterFactory<TCHAR, TCondensedJsonPrintPolicy<TCHAR>>::Create(&Out);
		FJsonSerializer::Serialize(Obj, W);
		return Out;
	}
}

AStreetDirector::AStreetDirector()
{
	PrimaryActorTick.bCanEverTick = true;
	SetRootComponent(CreateDefaultSubobject<USceneComponent>(TEXT("Root")));
	static ConstructorHelpers::FObjectFinder<UStaticMesh> Cube(TEXT("/Engine/BasicShapes/Cube.Cube"));
	static ConstructorHelpers::FObjectFinder<UMaterialInterface> Mat(TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
	CubeMesh = Cube.Object;
	BaseMaterial = Mat.Object;
}

AStreetDirector* AStreetDirector::Get(const UObject* WorldContext)
{
	UWorld* World = WorldContext ? WorldContext->GetWorld() : nullptr;
	if (!World) return nullptr;
	for (TActorIterator<AStreetDirector> It(World); It; ++It) return *It;
	return nullptr;
}

UGangLifeEngineSubsystem* AStreetDirector::Engine() const
{
	UGameInstance* GI = GetGameInstance();
	return GI ? GI->GetSubsystem<UGangLifeEngineSubsystem>() : nullptr;
}

void AStreetDirector::BeginPlay()
{
	Super::BeginPlay();
	// GPS: a dashed line of markers on the ground toward the objective
	UMaterialInstanceDynamic* M = UMaterialInstanceDynamic::Create(BaseMaterial, this);
	M->SetVectorParameterValue(TEXT("Color"), FLinearColor(1.f, 0.75f, 0.1f));
	for (int32 I = 0; I < GpsMarkers; ++I)
	{
		UStaticMeshComponent* C = NewObject<UStaticMeshComponent>(this);
		C->SetStaticMesh(CubeMesh);
		C->SetupAttachment(GetRootComponent());
		C->SetRelativeScale3D(FVector(1.4f, 0.35f, 0.04f));
		C->SetCollisionEnabled(ECollisionEnabled::NoCollision);
		C->SetCastShadow(false);
		C->SetMaterial(0, M);
		C->SetVisibility(false);
		C->RegisterComponent();
		Gps.Add(C);
	}
	if (UGangLifeEngineSubsystem* E = Engine())
	{
		E->OnLifeReady.AddDynamic(this, &AStreetDirector::OnLifeReady);
		if (E->HasLife()) SpawnPeople();
	}
}

void AStreetDirector::EndPlay(const EEndPlayReason::Type Reason)
{
	if (UGangLifeEngineSubsystem* E = Engine()) E->OnLifeReady.RemoveDynamic(this, &AStreetDirector::OnLifeReady);
	Super::EndPlay(Reason);
}

void AStreetDirector::OnLifeReady(bool bOk, const FString& Error)
{
	if (bOk) SpawnPeople();
}

void AStreetDirector::SpawnPeople()
{
	for (AStreetPerson* P : People) if (P) P->Destroy();
	People.Reset();
	SpawnCrew(TEXT("bellmont"), CourtyardSpot(), 520.f, -150.f, -30.f, 6,
		{ FLinearColor(0.03f, 0.03f, 0.04f), FLinearColor(0.2f, 0.08f, 0.3f), FLinearColor(0.12f, 0.12f, 0.13f), FLinearColor(0.25f, 0.22f, 0.18f) });
	SpawnCrew(TEXT("rook"), RookSpot(), 380.f, 200.f, 340.f, 5,
		{ FLinearColor(0.35f, 0.03f, 0.04f), FLinearColor(0.05f, 0.05f, 0.05f), FLinearColor(0.2f, 0.02f, 0.02f) });
}

void AStreetDirector::SpawnCrew(const FString& Org, const FVector& Center, float Radius, float ArcFrom, float ArcTo, int32 Max, const TArray<FLinearColor>& Clothes)
{
	UGangLifeEngineSubsystem* E = Engine();
	if (!E) return;
	TSharedPtr<FJsonObject> R;
	TSharedRef<TJsonReader<>> Reader = TJsonReaderFactory<>::Create(E->Call(TEXT("crewMembers"), FString::Printf(TEXT("{\"org\":\"%s\"}"), *Org)));
	if (!FJsonSerializer::Deserialize(Reader, R) || !R.IsValid()) return;
	const TArray<TSharedPtr<FJsonValue>>* List = nullptr;
	if (!R->TryGetArrayField(TEXT("people"), List)) return;

	struct FMember { FString Id; FString Name; int32 Rank = 0; };
	TArray<FMember> Crew;
	for (const TSharedPtr<FJsonValue>& V : *List)
	{
		const TSharedPtr<FJsonObject>* P = nullptr;
		if (!V->TryGetObject(P) || !P) continue;
		FMember M;
		(*P)->TryGetStringField(TEXT("id"), M.Id);
		(*P)->TryGetStringField(TEXT("name"), M.Name);
		(*P)->TryGetNumberField(TEXT("rank"), M.Rank);
		Crew.Add(M);
	}
	Crew.Sort([](const FMember& A, const FMember& B) { return A.Rank > B.Rank; });

	const int32 N = FMath::Min(Crew.Num(), Max);
	for (int32 K = 0; K < N; ++K)
	{
		const float A = FMath::DegreesToRadians(ArcFrom + K * ((ArcTo - ArcFrom) / FMath::Max(1, N - 1)));
		const FVector At = Center + FVector(FMath::Cos(A) * Radius, FMath::Sin(A) * Radius * 0.8f, 92.f);
		FActorSpawnParameters Params;
		Params.SpawnCollisionHandlingOverride = ESpawnActorCollisionHandlingMethod::AlwaysSpawn;
		AStreetPerson* P = GetWorld()->SpawnActor<AStreetPerson>(AStreetPerson::StaticClass(), At, FRotator::ZeroRotator, Params);
		if (!P) continue;
		P->Setup(Crew[K].Id, Crew[K].Name, Crew[K].Rank, Org, Clothes[K % Clothes.Num()]);
		People.Add(P);
	}
}

FString AStreetDirector::Interact(AStreetPerson* Person)
{
	if (!Person || Person->IsDown()) return FString();
	UGangLifeEngineSubsystem* E = Engine();
	const FString Mine = E ? E->GetHud().Org : FString();
	if (Person->Org != Mine)
	{
		return FString::Printf(TEXT("%s looks you up and down. This is not your block."), *Person->PersonName);
	}
	if (Stage != EStage::None)
	{
		return FString::Printf(TEXT("%s: \"You still got work to do. Go.\""), *Person->PersonName);
	}
	if (Person->Rank < 2)
	{
		return FString::Printf(TEXT("%s: \"I don't hand out work. Talk to somebody with rank.\""), *Person->PersonName);
	}
	Stage = EStage::Go;
	JobOrg = TEXT("rook");
	GiverId = Person->PersonId;
	GiverName = Person->PersonName;
	JobKills = 0;
	bRookCleared = StandingAt(TEXT("rook")) == 0;
	const TCHAR* Lines[] = {
		TEXT("Rook Street been talking. Go see them."),
		TEXT("Spin Rook Street's block. Make it loud."),
		TEXT("Rook Street need a reminder. Go."),
	};
	return FString::Printf(TEXT("%s: \"%s\"  (Follow the GPS east down Bellmont Ave.)"), *Person->PersonName, Lines[FMath::RandRange(0, 2)]);
}

int32 AStreetDirector::StandingAt(const FString& Org) const
{
	int32 N = 0;
	for (const AStreetPerson* P : People) if (P && P->Org == Org && !P->IsDown()) ++N;
	return N;
}

void AStreetDirector::OnFired(const FVector& At)
{
	if (!bIncident)
	{
		bIncident = true;
		IncidentAt = At;
		Kills.Reset();
	}
	SinceLastShot = 0.f;
	// anyone near a gunshot reacts; opps shoot back
	for (AStreetPerson* P : People)
	{
		if (P && !P->IsDown() && FVector::Dist(P->GetActorLocation(), At) < 3500.f) P->Alert();
	}
}

void AStreetDirector::OnPersonDown(AStreetPerson* Person)
{
	if (!Person) return;
	if (!bIncident) OnFired(Person->GetActorLocation());
	Kills.Add({ Person->PersonId, Person->PersonName });
	if (Stage != EStage::None && Person->Org == JobOrg) ++JobKills;
	Notice(FString::Printf(TEXT("%s is down."), *Person->PersonName));

	if (Person->Org == TEXT("rook") && !bRookCleared && StandingAt(TEXT("rook")) == 0)
	{
		bRookCleared = true;
		TSharedRef<FJsonObject> D = MakeShared<FJsonObject>();
		D->SetStringField(TEXT("org"), TEXT("rook"));
		D->SetStringField(TEXT("district"), TEXT("rook"));
		D->SetStringField(TEXT("spot"), RookSpotName);
		CloseIncident(); // the shooting is on record before the block changes hands
		Report(TEXT("blockTaken"), D);
		if (Stage == EStage::Go || Stage == EStage::Hit)
		{
			Stage = EStage::Back;
			Notice(TEXT("Rook Street's block is empty. Get back to the Bellmont Houses."));
		}
	}
}

void AStreetDirector::CloseIncident()
{
	if (!bIncident) return;
	bIncident = false;
	const bool bAtRook = FVector::Dist2D(IncidentAt, RookSpot()) < FVector::Dist2D(IncidentAt, CourtyardSpot());
	int32 Witnesses = 0;
	for (const AStreetPerson* P : People)
	{
		if (P && !P->IsDown() && FVector::Dist(P->GetActorLocation(), IncidentAt) < 3000.f) ++Witnesses;
	}
	TSharedRef<FJsonObject> D = MakeShared<FJsonObject>();
	D->SetStringField(TEXT("spot"), bAtRook ? RookSpotName : HomeSpotName);
	D->SetStringField(TEXT("district"), bAtRook ? TEXT("rook") : TEXT("bellmont"));
	D->SetStringField(TEXT("org"), bAtRook ? TEXT("rook") : TEXT("bellmont"));
	D->SetNumberField(TEXT("witnesses"), Witnesses);
	TArray<TSharedPtr<FJsonValue>> Killed;
	for (const FKill& K : Kills)
	{
		TSharedRef<FJsonObject> V = MakeShared<FJsonObject>();
		V->SetStringField(TEXT("person"), K.Id);
		V->SetStringField(TEXT("name"), K.Name);
		Killed.Add(MakeShared<FJsonValueObject>(V));
	}
	D->SetArrayField(TEXT("killed"), Killed);
	Kills.Reset();
	Report(TEXT("shooting"), D);
}

void AStreetDirector::OnPlayerDropped(const FString& ByOrg)
{
	CloseIncident();
	TSharedRef<FJsonObject> D = MakeShared<FJsonObject>();
	D->SetStringField(TEXT("org"), ByOrg);
	Report(TEXT("shot"), D);
	FailJob(TEXT("You got hit. The job is off."));
	for (AStreetPerson* P : People) if (P && !P->IsDown() && P->Org != TEXT("bellmont")) P->Calm();
	if (ACharacter* Player = UGameplayStatics::GetPlayerCharacter(this, 0))
	{
		Player->TeleportTo(CourtyardSpot() + FVector(0.f, 900.f, 120.f), FRotator(0.f, 90.f, 0.f));
		if (APlayerController* PC = Cast<APlayerController>(Player->GetController())) PC->SetControlRotation(FRotator(0.f, 90.f, 0.f));
	}
}

void AStreetDirector::FailJob(const FString& Why)
{
	if (Stage == EStage::None) return;
	Stage = EStage::None;
	HideGps();
	ObjectiveTitle.Empty();
	ObjectiveDetail.Empty();
	Notice(Why);
}

void AStreetDirector::Report(const FString& Event, const TSharedRef<FJsonObject>& Data)
{
	UGangLifeEngineSubsystem* E = Engine();
	if (!E) return;
	FString Message;
	const bool bOk = E->ReportStreetEvent(Event, ToJson(Data), Message);
	if (!Message.IsEmpty()) Notice(Message);
	else if (!bOk) Notice(TEXT("The engine did not take that."));
}

void AStreetDirector::Notice(const FString& Text)
{
	APlayerController* PC = UGameplayStatics::GetPlayerController(this, 0);
	if (AGangLifeHUD* Hud = PC ? Cast<AGangLifeHUD>(PC->GetHUD()) : nullptr) Hud->ShowNotice(Text);
}

void AStreetDirector::HideGps()
{
	for (UStaticMeshComponent* C : Gps) if (C) C->SetVisibility(false);
}

void AStreetDirector::UpdateGps(const FVector& Target)
{
	ACharacter* Player = UGameplayStatics::GetPlayerCharacter(this, 0);
	if (!Player) return;
	const FVector From(Player->GetActorLocation().X, Player->GetActorLocation().Y, 0.f);
	const FVector To(Target.X, Target.Y, 0.f);
	// leave the courtyard through the gate, then follow the avenue
	TArray<FVector> Path = { From };
	if (From.Y < -1300.f && To.Y > -1300.f) Path.Add(FVector(0.f, -1000.f, 0.f));
	if (FMath::Abs(From.X - To.X) > 2000.f) Path.Add(FVector(Path.Last().X, 300.f, 0.f));
	if (FMath::Abs(From.X - To.X) > 2000.f) Path.Add(FVector(To.X, 300.f, 0.f));
	if (To.Y < -1300.f && Path.Last().Y > -1300.f) { Path.Add(FVector(0.f, 300.f, 0.f)); Path.Add(FVector(0.f, -1000.f, 0.f)); }
	Path.Add(To);

	int32 Used = 0;
	float Carry = 250.f;
	for (int32 S = 0; S + 1 < Path.Num() && Used < Gps.Num(); ++S)
	{
		const FVector A = Path[S], B = Path[S + 1];
		const float Len = FVector::Dist(A, B);
		const FVector Dir = Len > 1.f ? (B - A) / Len : FVector::ForwardVector;
		float T = Carry;
		for (; T < Len && Used < Gps.Num(); T += 450.f)
		{
			UStaticMeshComponent* C = Gps[Used++];
			C->SetWorldLocation(A + Dir * T + FVector(0, 0, 20.f));
			C->SetWorldRotation(Dir.Rotation());
			C->SetVisibility(true);
		}
		Carry = T - Len;
	}
	for (int32 I = Used; I < Gps.Num(); ++I) Gps[I]->SetVisibility(false);
}

void AStreetDirector::Tick(float DeltaSeconds)
{
	Super::Tick(DeltaSeconds);
	ACharacter* Player = UGameplayStatics::GetPlayerCharacter(this, 0);
	if (!Player) return;
	const FVector Me = Player->GetActorLocation();

	// a shooting ends when the shots stop or you leave: then it goes on the record as one incident
	if (bIncident)
	{
		SinceLastShot += DeltaSeconds;
		if (SinceLastShot > 12.f || FVector::Dist2D(Me, IncidentAt) > 6000.f) CloseIncident();
	}

	if (Stage == EStage::None) return;
	GpsClock -= DeltaSeconds;
	const FVector Target = Stage == EStage::Back ? CourtyardSpot() : RookSpot();
	const float Meters = FVector::Dist2D(Me, Target) / 100.f;
	if (GpsClock <= 0.f)
	{
		GpsClock = 0.4f;
		if (Stage == EStage::Hit) HideGps(); else UpdateGps(Target);
	}
	switch (Stage)
	{
	case EStage::Go:
		ObjectiveTitle = TEXT("Spin Rook Street's block");
		ObjectiveDetail = FString::Printf(TEXT("Follow the GPS - %d m"), FMath::RoundToInt(Meters));
		if (Meters < 25.f) Stage = bRookCleared ? EStage::Back : EStage::Hit;
		break;
	case EStage::Hit:
		ObjectiveTitle = TEXT("Spin Rook Street's block");
		ObjectiveDetail = FString::Printf(TEXT("%d of them still standing"), StandingAt(TEXT("rook")));
		if (Meters > 80.f) Stage = EStage::Go;
		break;
	case EStage::Back:
		ObjectiveTitle = TEXT("Get back to the block");
		ObjectiveDetail = FString::Printf(TEXT("Bellmont Houses - %d m"), FMath::RoundToInt(Meters));
		if (Meters < 7.f)
		{
			CloseIncident();
			TSharedRef<FJsonObject> D = MakeShared<FJsonObject>();
			D->SetStringField(TEXT("org"), JobOrg);
			D->SetNumberField(TEXT("kills"), JobKills);
			D->SetStringField(TEXT("giver"), GiverId);
			Stage = EStage::None;
			HideGps();
			ObjectiveTitle.Empty();
			ObjectiveDetail.Empty();
			Report(TEXT("jobPaid"), D);
		}
		break;
	default:
		break;
	}
}
