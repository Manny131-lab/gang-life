#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "StreetPerson.generated.h"

class UCapsuleComponent;
class UStaticMeshComponent;
class UTextRenderComponent;
class UMaterialInterface;

/** One of the engine's real people standing in the world (crew members, opps). Placeholder body for now. */
UCLASS()
class GANGLIFE_API AStreetPerson : public AActor
{
	GENERATED_BODY()

public:
	AStreetPerson();

	void Setup(const FString& InPersonId, const FString& InName, int32 InRank, const FString& InOrg, const FLinearColor& Clothes);
	/** A bullet landed. Returns true if this shot put them down. */
	bool TakeHit();
	bool IsDown() const { return bDown; }
	void Alert() { bAlerted = true; }
	void Calm() { bAlerted = false; }

	FString PersonId;
	FString PersonName;
	FString Org;
	int32 Rank = 0;

	virtual void Tick(float DeltaSeconds) override;

private:
	void Fall();

	UPROPERTY(VisibleAnywhere) TObjectPtr<UCapsuleComponent> Capsule;
	UPROPERTY(VisibleAnywhere) TObjectPtr<UStaticMeshComponent> Body;
	UPROPERTY(VisibleAnywhere) TObjectPtr<UStaticMeshComponent> Head;
	UPROPERTY(VisibleAnywhere) TObjectPtr<UTextRenderComponent> NamePlate;
	UPROPERTY() TObjectPtr<UMaterialInterface> BaseMaterial;

	int32 Health = 2;
	bool bDown = false;
	bool bAlerted = false;
	float ShootClock = 0.f;
	float FallAlpha = 0.f;
};
