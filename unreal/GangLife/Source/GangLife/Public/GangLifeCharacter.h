#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "GangLifeCharacter.generated.h"

class AStreetPerson;
class UCameraComponent;
class UInputAction;
class UInputMappingContext;
class UPointLightComponent;
class UStaticMeshComponent;
struct FInputActionValue;

/**
 * You, in first person on the street. Walking, talking to people, and the engine's street gun
 * (only if the engine says you're carrying one). What any of it means is the engine's call.
 */
UCLASS()
class GANGLIFE_API AGangLifeCharacter : public ACharacter
{
	GENERATED_BODY()

public:
	AGangLifeCharacter();
	virtual void Tick(float DeltaSeconds) override;

	/** An opp fired at you. */
	void ShotAt(bool bHit, const FString& ByOrg);

	// read by the HUD
	bool IsGunDrawn() const { return bDrawn; }
	bool IsAiming() const { return bAiming; }
	int32 GetAmmo() const { return Ammo; }
	int32 GetHealth() const { return Health; }
	bool IsReloading() const { return ReloadClock > 0.f; }
	float GetHurtFlash() const { return HurtFlash; }
	FString GetPrompt() const;

protected:
	virtual void SetupPlayerInputComponent(UInputComponent* PlayerInputComponent) override;
	virtual void PawnClientRestart() override;

	void Move(const FInputActionValue& Value);
	void Look(const FInputActionValue& Value);
	void SprintStart(const FInputActionValue& Value);
	void SprintStop(const FInputActionValue& Value);
	void NextWeek(const FInputActionValue& Value);
	void Interact(const FInputActionValue& Value);
	void ToggleGun(const FInputActionValue& Value);
	void FireStart(const FInputActionValue& Value);
	void AimStart(const FInputActionValue& Value);
	void AimStop(const FInputActionValue& Value);
	void Reload(const FInputActionValue& Value);

	void Fire();
	void Notice(const FString& Text);
	AStreetPerson* LookTarget(float Range) const;

	UPROPERTY(VisibleAnywhere, Category = "Camera") TObjectPtr<UCameraComponent> Camera;
	UPROPERTY(VisibleAnywhere, Category = "Gun") TObjectPtr<UStaticMeshComponent> Gun;
	UPROPERTY(VisibleAnywhere, Category = "Gun") TObjectPtr<UStaticMeshComponent> GunGrip;
	UPROPERTY(VisibleAnywhere, Category = "Gun") TObjectPtr<UPointLightComponent> Flash;

	// Input is built in code so the project needs no input assets yet.
	UPROPERTY() TObjectPtr<UInputMappingContext> Mapping;
	UPROPERTY() TObjectPtr<UInputAction> MoveAction;
	UPROPERTY() TObjectPtr<UInputAction> LookAction;
	UPROPERTY() TObjectPtr<UInputAction> JumpAction;
	UPROPERTY() TObjectPtr<UInputAction> SprintAction;
	UPROPERTY() TObjectPtr<UInputAction> NextWeekAction;
	UPROPERTY() TObjectPtr<UInputAction> InteractAction;
	UPROPERTY() TObjectPtr<UInputAction> GunAction;
	UPROPERTY() TObjectPtr<UInputAction> FireAction;
	UPROPERTY() TObjectPtr<UInputAction> AimAction;
	UPROPERTY() TObjectPtr<UInputAction> ReloadAction;

	UPROPERTY(EditAnywhere, Category = "Movement") float WalkSpeed = 300.f;
	UPROPERTY(EditAnywhere, Category = "Movement") float SprintSpeed = 620.f;

private:
	bool bDrawn = false;
	bool bAiming = false;
	int32 Ammo = 12;
	int32 Health = 100;
	float ReloadClock = 0.f;
	float FireCooldown = 0.f;
	float FlashClock = 0.f;
	float HurtFlash = 0.f;
	float Kick = 0.f;
	float RegenClock = 0.f;
};
