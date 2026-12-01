#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "StreetDirector.generated.h"

class AStreetPerson;
class UStaticMeshComponent;
class UMaterialInterface;
class UStaticMesh;
class UGangLifeEngineSubsystem;

/**
 * Runs what happens on the street and reports it to the engine: the engine's people standing on their
 * blocks, crew jobs (spin a rival block), shootings (one incident = one engine case), getting shot.
 * Every consequence (cases, money, standing, heat, territory) is the engine's, through street.* events.
 */
UCLASS()
class GANGLIFE_API AStreetDirector : public AActor
{
	GENERATED_BODY()

public:
	AStreetDirector();
	static AStreetDirector* Get(const UObject* WorldContext);

	static FVector CourtyardSpot() { return FVector(0.f, -2700.f, 0.f); }
	static FVector RookSpot() { return FVector(25000.f, 850.f, 0.f); }

	/** Press E on someone. Returns what to show. */
	FString Interact(AStreetPerson* Person);
	/** The player fired a shot from here. */
	void OnFired(const FVector& At);
	/** A shot put someone down. */
	void OnPersonDown(AStreetPerson* Person);
	/** An opp's bullet hit the player hard enough to drop them. */
	void OnPlayerDropped(const FString& ByOrg);

	bool HasJob() const { return Stage != EStage::None; }
	FString ObjectiveTitle;
	FString ObjectiveDetail;

	virtual void Tick(float DeltaSeconds) override;

protected:
	virtual void BeginPlay() override;
	virtual void EndPlay(const EEndPlayReason::Type Reason) override;

private:
	enum class EStage : uint8 { None, Go, Hit, Back };

	UFUNCTION() void OnLifeReady(bool bOk, const FString& Error);
	void SpawnPeople();
	void SpawnCrew(const FString& Org, const FVector& Center, float Radius, float ArcFrom, float ArcTo, int32 Max, const TArray<FLinearColor>& Clothes);
	void CloseIncident();
	void Report(const FString& Event, const TSharedRef<class FJsonObject>& Data);
	void Notice(const FString& Text);
	void UpdateGps(const FVector& Target);
	void HideGps();
	void FailJob(const FString& Why);
	int32 StandingAt(const FString& Org) const;
	UGangLifeEngineSubsystem* Engine() const;

	UPROPERTY() TArray<TObjectPtr<AStreetPerson>> People;
	UPROPERTY() TArray<TObjectPtr<UStaticMeshComponent>> Gps;
	UPROPERTY() TObjectPtr<UStaticMesh> CubeMesh;
	UPROPERTY() TObjectPtr<UMaterialInterface> BaseMaterial;

	EStage Stage = EStage::None;
	FString JobOrg;
	FString GiverId;
	FString GiverName;
	int32 JobKills = 0;

	struct FKill { FString Id; FString Name; };
	bool bIncident = false;
	FVector IncidentAt = FVector::ZeroVector;
	float SinceLastShot = 0.f;
	TArray<FKill> Kills;
	bool bRookCleared = false;
	float GpsClock = 0.f;
};
