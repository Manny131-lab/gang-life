#include "GangLifeCharacter.h"

#include "Camera/CameraComponent.h"
#include "Components/CapsuleComponent.h"
#include "Components/PointLightComponent.h"
#include "Components/StaticMeshComponent.h"
#include "EnhancedInputComponent.h"
#include "EnhancedInputSubsystems.h"
#include "Engine/LocalPlayer.h"
#include "Engine/StaticMesh.h"
#include "Engine/World.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "GameFramework/PlayerController.h"
#include "GangLifeEngineSubsystem.h"
#include "GangLifeHUD.h"
#include "InputAction.h"
#include "InputMappingContext.h"
#include "InputModifiers.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "StreetDirector.h"
#include "StreetPerson.h"
#include "UObject/ConstructorHelpers.h"

namespace
{
	constexpr int32 MagSize = 12;
	const FVector GunHip(32.f, 14.f, -16.f);
	const FVector GunAds(26.f, 0.f, -8.f);
}

AGangLifeCharacter::AGangLifeCharacter()
{
	PrimaryActorTick.bCanEverTick = true;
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

	// the street gun in your hand: a blockout pistol until the real model lands
	static ConstructorHelpers::FObjectFinder<UStaticMesh> Cube(TEXT("/Engine/BasicShapes/Cube.Cube"));
	Gun = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("Gun"));
	Gun->SetupAttachment(Camera);
	Gun->SetStaticMesh(Cube.Object);
	Gun->SetRelativeLocation(GunHip);
	Gun->SetRelativeScale3D(FVector(0.2f, 0.035f, 0.045f));
	Gun->SetCollisionEnabled(ECollisionEnabled::NoCollision);
	Gun->SetCastShadow(false);
	Gun->SetVisibility(false);
	GunGrip = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("GunGrip"));
	GunGrip->SetupAttachment(Gun);
	GunGrip->SetStaticMesh(Cube.Object);
	GunGrip->SetRelativeLocation(FVector(-30.f, 0.f, -90.f));
	GunGrip->SetRelativeRotation(FRotator(-15.f, 0.f, 0.f));
	GunGrip->SetRelativeScale3D(FVector(0.3f, 0.9f, 1.6f));
	GunGrip->SetCollisionEnabled(ECollisionEnabled::NoCollision);
	GunGrip->SetCastShadow(false);
	GunGrip->SetVisibility(false);

	Flash = CreateDefaultSubobject<UPointLightComponent>(TEXT("MuzzleFlash"));
	Flash->SetupAttachment(Gun);
	Flash->SetRelativeLocation(FVector(70.f, 0.f, 0.f));
	Flash->SetIntensity(0.f);
	Flash->SetAttenuationRadius(600.f);
	Flash->SetLightColor(FLinearColor(1.f, 0.7f, 0.35f));
	Flash->SetCastShadows(false);

	auto MakeAction = [this](const TCHAR* Name, EInputActionValueType Type)
	{
		UInputAction* A = CreateDefaultSubobject<UInputAction>(Name);
		A->ValueType = Type;
		return A;
	};
	MoveAction = MakeAction(TEXT("MoveAction"), EInputActionValueType::Axis2D);
	LookAction = MakeAction(TEXT("LookAction"), EInputActionValueType::Axis2D);
	JumpAction = MakeAction(TEXT("JumpAction"), EInputActionValueType::Boolean);
	SprintAction = MakeAction(TEXT("SprintAction"), EInputActionValueType::Boolean);
	NextWeekAction = MakeAction(TEXT("NextWeekAction"), EInputActionValueType::Boolean);
	InteractAction = MakeAction(TEXT("InteractAction"), EInputActionValueType::Boolean);
	GunAction = MakeAction(TEXT("GunAction"), EInputActionValueType::Boolean);
	FireAction = MakeAction(TEXT("FireAction"), EInputActionValueType::Boolean);
	AimAction = MakeAction(TEXT("AimAction"), EInputActionValueType::Boolean);
	ReloadAction = MakeAction(TEXT("ReloadAction"), EInputActionValueType::Boolean);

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
	Mapping->MapKey(InteractAction, EKeys::E);
	Mapping->MapKey(GunAction, EKeys::Q);
	Mapping->MapKey(FireAction, EKeys::LeftMouseButton);
	Mapping->MapKey(AimAction, EKeys::RightMouseButton);
	Mapping->MapKey(ReloadAction, EKeys::R);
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
	Input->BindAction(InteractAction, ETriggerEvent::Started, this, &AGangLifeCharacter::Interact);
	Input->BindAction(GunAction, ETriggerEvent::Started, this, &AGangLifeCharacter::ToggleGun);
	Input->BindAction(FireAction, ETriggerEvent::Started, this, &AGangLifeCharacter::FireStart);
	Input->BindAction(AimAction, ETriggerEvent::Started, this, &AGangLifeCharacter::AimStart);
	Input->BindAction(AimAction, ETriggerEvent::Completed, this, &AGangLifeCharacter::AimStop);
	Input->BindAction(ReloadAction, ETriggerEvent::Started, this, &AGangLifeCharacter::Reload);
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
	const float Scale = bAiming ? 0.55f : 1.f;
	AddControllerYawInput(Axis.X * Scale);
	AddControllerPitchInput(-Axis.Y * Scale);
}

void AGangLifeCharacter::SprintStart(const FInputActionValue&) { GetCharacterMovement()->MaxWalkSpeed = SprintSpeed; }
void AGangLifeCharacter::SprintStop(const FInputActionValue&) { GetCharacterMovement()->MaxWalkSpeed = WalkSpeed; }

void AGangLifeCharacter::Notice(const FString& Text)
{
	if (APlayerController* PC = Cast<APlayerController>(GetController()))
	{
		if (AGangLifeHUD* Hud = Cast<AGangLifeHUD>(PC->GetHUD())) Hud->ShowNotice(Text);
	}
}

void AGangLifeCharacter::NextWeek(const FInputActionValue&)
{
	UGangLifeEngineSubsystem* Engine = GetGameInstance() ? GetGameInstance()->GetSubsystem<UGangLifeEngineSubsystem>() : nullptr;
	if (!Engine) return;
	AStreetDirector* Director = AStreetDirector::Get(this);
	if (Director && Director->HasJob()) { Notice(TEXT("Finish the job first.")); return; }
	FString Message;
	const bool bOk = Engine->AdvanceWeek(Message);
	Notice(bOk ? (Message.IsEmpty() ? TEXT("A week went by.") : Message) : Message);
}

AStreetPerson* AGangLifeCharacter::LookTarget(float Range) const
{
	FHitResult Hit;
	const FVector From = Camera->GetComponentLocation();
	const FVector To = From + Camera->GetForwardVector() * Range;
	FCollisionQueryParams Params(SCENE_QUERY_STAT(LookTarget), false, this);
	if (!GetWorld()->LineTraceSingleByChannel(Hit, From, To, ECC_Visibility, Params)) return nullptr;
	return Cast<AStreetPerson>(Hit.GetActor());
}

FString AGangLifeCharacter::GetPrompt() const
{
	AStreetPerson* P = LookTarget(350.f);
	if (!P || P->IsDown()) return FString();
	return FString::Printf(TEXT("E  Talk to %s"), *P->PersonName);
}

void AGangLifeCharacter::Interact(const FInputActionValue&)
{
	AStreetDirector* Director = AStreetDirector::Get(this);
	AStreetPerson* P = LookTarget(350.f);
	if (!Director || !P) return;
	const FString Text = Director->Interact(P);
	if (!Text.IsEmpty()) Notice(Text);
}

void AGangLifeCharacter::ToggleGun(const FInputActionValue&)
{
	if (bDrawn)
	{
		bDrawn = false;
		bAiming = false;
	}
	else
	{
		// the gun is the engine's: no gun on you in the engine, nothing to pull
		UGangLifeEngineSubsystem* Engine = GetGameInstance() ? GetGameInstance()->GetSubsystem<UGangLifeEngineSubsystem>() : nullptr;
		if (!Engine || Engine->GetHud().Carrying.IsEmpty())
		{
			Notice(TEXT("You don't have a gun on you."));
			return;
		}
		bDrawn = true;
	}
	Gun->SetVisibility(bDrawn);
	GunGrip->SetVisibility(bDrawn);
}

void AGangLifeCharacter::AimStart(const FInputActionValue&) { if (bDrawn) bAiming = true; }
void AGangLifeCharacter::AimStop(const FInputActionValue&) { bAiming = false; }

void AGangLifeCharacter::Reload(const FInputActionValue&)
{
	if (!bDrawn || ReloadClock > 0.f || Ammo == MagSize) return;
	ReloadClock = 1.6f;
}

void AGangLifeCharacter::FireStart(const FInputActionValue&)
{
	Fire();
}

void AGangLifeCharacter::Fire()
{
	if (!bDrawn || ReloadClock > 0.f || FireCooldown > 0.f) return;
	if (Ammo <= 0) { ReloadClock = 1.6f; return; }
	--Ammo;
	FireCooldown = 0.18f;
	FlashClock = 0.05f;
	Kick = 1.f;

	// spread: tight when aiming, loose from the hip
	const float Spread = bAiming ? 0.4f : 2.2f;
	const FVector Dir = FMath::VRandCone(Camera->GetForwardVector(), FMath::DegreesToRadians(Spread));
	const FVector From = Camera->GetComponentLocation();
	FHitResult Hit;
	FCollisionQueryParams Params(SCENE_QUERY_STAT(PlayerShot), false, this);
	AStreetDirector* Director = AStreetDirector::Get(this);
	if (Director) Director->OnFired(GetActorLocation());
	if (GetWorld()->LineTraceSingleByChannel(Hit, From, From + Dir * 8000.f, ECC_Visibility, Params))
	{
		if (AStreetPerson* P = Cast<AStreetPerson>(Hit.GetActor()))
		{
			if (P->TakeHit() && Director) Director->OnPersonDown(P);
		}
	}
	// recoil kicks the view up and a little sideways
	AddControllerPitchInput(-(bAiming ? 0.9f : 1.6f));
	AddControllerYawInput(FMath::FRandRange(-0.35f, 0.35f));
	if (Ammo == 0) ReloadClock = 1.6f;
}

void AGangLifeCharacter::ShotAt(bool bHit, const FString& ByOrg)
{
	if (Health <= 0) return;
	if (!bHit) return;
	Health -= FMath::RandRange(12, 22);
	HurtFlash = 1.f;
	if (Health <= 0)
	{
		Health = 100;
		bDrawn = false;
		bAiming = false;
		Gun->SetVisibility(false);
		GunGrip->SetVisibility(false);
		if (AStreetDirector* Director = AStreetDirector::Get(this)) Director->OnPlayerDropped(ByOrg);
	}
}

void AGangLifeCharacter::Tick(float DeltaSeconds)
{
	Super::Tick(DeltaSeconds);
	FireCooldown = FMath::Max(0.f, FireCooldown - DeltaSeconds);
	HurtFlash = FMath::Max(0.f, HurtFlash - DeltaSeconds * 1.5f);
	if (ReloadClock > 0.f)
	{
		ReloadClock -= DeltaSeconds;
		if (ReloadClock <= 0.f) { ReloadClock = 0.f; Ammo = MagSize; }
	}
	// slow health back when nobody is shooting at you
	if (HurtFlash <= 0.f && Health < 100)
	{
		RegenClock += DeltaSeconds;
		if (RegenClock > 0.15f) { RegenClock = 0.f; Health = FMath::Min(100, Health + 1); }
	}

	FlashClock = FMath::Max(0.f, FlashClock - DeltaSeconds);
	Flash->SetIntensity(FlashClock > 0.f ? 30000.f : 0.f);

	Kick = FMath::Max(0.f, Kick - DeltaSeconds * 8.f);
	const float TargetFov = bAiming ? 58.f : 85.f;
	Camera->SetFieldOfView(FMath::FInterpTo(Camera->FieldOfView, TargetFov, DeltaSeconds, 12.f));
	const FVector Rest = bAiming ? GunAds : GunHip;
	const FVector Reloading = ReloadClock > 0.f ? FVector(0.f, 0.f, -18.f) : FVector::ZeroVector;
	Gun->SetRelativeLocation(FMath::VInterpTo(Gun->GetRelativeLocation(), Rest + Reloading + FVector(-6.f * Kick, 0.f, 0.f), DeltaSeconds, 18.f));
	Gun->SetRelativeRotation(FRotator(10.f * Kick, 0.f, 0.f));
}
