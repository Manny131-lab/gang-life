#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "GangLifeCharacter.generated.h"

class UCameraComponent;
class UInputAction;
class UInputMappingContext;
struct FInputActionValue;

/** You, in first person on the street. Walking, looking, sprinting; the engine decides what anything means. */
UCLASS()
class GANGLIFE_API AGangLifeCharacter : public ACharacter
{
	GENERATED_BODY()

public:
	AGangLifeCharacter();

protected:
	virtual void SetupPlayerInputComponent(UInputComponent* PlayerInputComponent) override;
	virtual void PawnClientRestart() override;

	void Move(const FInputActionValue& Value);
	void Look(const FInputActionValue& Value);
	void SprintStart(const FInputActionValue& Value);
	void SprintStop(const FInputActionValue& Value);
	void NextWeek(const FInputActionValue& Value);

	UPROPERTY(VisibleAnywhere, Category = "Camera") TObjectPtr<UCameraComponent> Camera;

	// Input is built in code so the project needs no input assets yet.
	UPROPERTY() TObjectPtr<UInputMappingContext> Mapping;
	UPROPERTY() TObjectPtr<UInputAction> MoveAction;
	UPROPERTY() TObjectPtr<UInputAction> LookAction;
	UPROPERTY() TObjectPtr<UInputAction> JumpAction;
	UPROPERTY() TObjectPtr<UInputAction> SprintAction;
	UPROPERTY() TObjectPtr<UInputAction> NextWeekAction;

	UPROPERTY(EditAnywhere, Category = "Movement") float WalkSpeed = 300.f;
	UPROPERTY(EditAnywhere, Category = "Movement") float SprintSpeed = 620.f;
};
