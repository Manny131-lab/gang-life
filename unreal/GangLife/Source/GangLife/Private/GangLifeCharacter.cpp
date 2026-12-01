#include "GangLifeCharacter.h"

#include "Camera/CameraComponent.h"
#include "Components/CapsuleComponent.h"
#include "EnhancedInputComponent.h"
#include "EnhancedInputSubsystems.h"
#include "Engine/LocalPlayer.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "GameFramework/PlayerController.h"
#include "GangLifeEngineSubsystem.h"
#include "GangLifeHUD.h"
#include "InputAction.h"
#include "InputMappingContext.h"
#include "InputModifiers.h"

AGangLifeCharacter::AGangLifeCharacter()
{
	GetCapsuleComponent()->InitCapsuleSize(40.f, 90.f);
	bUseControllerRotationYaw = true;
	GetCharacterMovement()->MaxWalkSpeed = WalkSpeed;
	GetCharacterMovement()->JumpZVelocity = 420.f;
	GetCharacterMovement()->AirControl = 0.25f;

	Camera = CreateDefaultSubobject<UCameraComponent>(TEXT("Camera"));
	Camera->SetupAttachment(GetCapsuleComponent());
	Camera->SetRelativeLocation(FVector(0.f, 0.f, 72.f)); // eye height, about 1.62 m
	Camera->bUsePawnControlRotation = true;
	Camera->SetFieldOfView(85.f);

	MoveAction = CreateDefaultSubobject<UInputAction>(TEXT("MoveAction"));
	MoveAction->ValueType = EInputActionValueType::Axis2D;
	LookAction = CreateDefaultSubobject<UInputAction>(TEXT("LookAction"));
	LookAction->ValueType = EInputActionValueType::Axis2D;
	JumpAction = CreateDefaultSubobject<UInputAction>(TEXT("JumpAction"));
	SprintAction = CreateDefaultSubobject<UInputAction>(TEXT("SprintAction"));
	NextWeekAction = CreateDefaultSubobject<UInputAction>(TEXT("NextWeekAction"));

	Mapping = CreateDefaultSubobject<UInputMappingContext>(TEXT("Mapping"));
	// W/S drive forward (Y), A/D drive right (X)
	FEnhancedActionKeyMapping& W = Mapping->MapKey(MoveAction, EKeys::W);
	W.Modifiers.Add(CreateDefaultSubobject<UInputModifierSwizzleAxis>(TEXT("SwizzleW")));
	FEnhancedActionKeyMapping& S = Mapping->MapKey(MoveAction, EKeys::S);
	S.Modifiers.Add(CreateDefaultSubobject<UInputModifierSwizzleAxis>(TEXT("SwizzleS")));
	S.Modifiers.Add(CreateDefaultSubobject<UInputModifierNegate>(TEXT("NegateS")));
	Mapping->MapKey(MoveAction, EKeys::D);
	FEnhancedActionKeyMapping& A = Mapping->MapKey(MoveAction, EKeys::A);
	A.Modifiers.Add(CreateDefaultSubobject<UInputModifierNegate>(TEXT("NegateA")));
	Mapping->MapKey(LookAction, EKeys::Mouse2D);
	Mapping->MapKey(JumpAction, EKeys::SpaceBar);
	Mapping->MapKey(SprintAction, EKeys::LeftShift);
	Mapping->MapKey(NextWeekAction, EKeys::N);
}

void AGangLifeCharacter::PawnClientRestart()
{
	Super::PawnClientRestart();
	if (APlayerController* PC = Cast<APlayerController>(GetController()))
	{
		if (UEnhancedInputLocalPlayerSubsystem* Input = ULocalPlayer::GetSubsystem<UEnhancedInputLocalPlayerSubsystem>(PC->GetLocalPlayer()))
		{
			Input->AddMappingContext(Mapping, 0);
		}
	}
}

void AGangLifeCharacter::SetupPlayerInputComponent(UInputComponent* PlayerInputComponent)
{
	Super::SetupPlayerInputComponent(PlayerInputComponent);
	UEnhancedInputComponent* Input = CastChecked<UEnhancedInputComponent>(PlayerInputComponent);
	Input->BindAction(MoveAction, ETriggerEvent::Triggered, this, &AGangLifeCharacter::Move);
	Input->BindAction(LookAction, ETriggerEvent::Triggered, this, &AGangLifeCharacter::Look);
	Input->BindAction(JumpAction, ETriggerEvent::Started, this, &ACharacter::Jump);
	Input->BindAction(JumpAction, ETriggerEvent::Completed, this, &ACharacter::StopJumping);
	Input->BindAction(SprintAction, ETriggerEvent::Started, this, &AGangLifeCharacter::SprintStart);
	Input->BindAction(SprintAction, ETriggerEvent::Completed, this, &AGangLifeCharacter::SprintStop);
	Input->BindAction(NextWeekAction, ETriggerEvent::Started, this, &AGangLifeCharacter::NextWeek);
}

void AGangLifeCharacter::Move(const FInputActionValue& Value)
{
	const FVector2D Axis = Value.Get<FVector2D>();
	if (!Controller) return;
	const FRotator Yaw(0.f, Controller->GetControlRotation().Yaw, 0.f);
	AddMovementInput(FRotationMatrix(Yaw).GetUnitAxis(EAxis::X), Axis.Y);
	AddMovementInput(FRotationMatrix(Yaw).GetUnitAxis(EAxis::Y), Axis.X);
}

void AGangLifeCharacter::Look(const FInputActionValue& Value)
{
	const FVector2D Axis = Value.Get<FVector2D>();
	AddControllerYawInput(Axis.X);
	AddControllerPitchInput(-Axis.Y);
}

void AGangLifeCharacter::SprintStart(const FInputActionValue&) { GetCharacterMovement()->MaxWalkSpeed = SprintSpeed; }
void AGangLifeCharacter::SprintStop(const FInputActionValue&) { GetCharacterMovement()->MaxWalkSpeed = WalkSpeed; }

void AGangLifeCharacter::NextWeek(const FInputActionValue&)
{
	UGangLifeEngineSubsystem* Engine = GetGameInstance() ? GetGameInstance()->GetSubsystem<UGangLifeEngineSubsystem>() : nullptr;
	if (!Engine) return;
	FString Message;
	const bool bOk = Engine->AdvanceWeek(Message);
	if (APlayerController* PC = Cast<APlayerController>(GetController()))
	{
		if (AGangLifeHUD* Hud = Cast<AGangLifeHUD>(PC->GetHUD()))
		{
			Hud->ShowNotice(bOk ? (Message.IsEmpty() ? TEXT("A week went by.") : Message) : Message);
		}
	}
}
