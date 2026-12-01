#include "StreetPerson.h"

#include "Components/CapsuleComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Components/TextRenderComponent.h"
#include "Engine/StaticMesh.h"
#include "Engine/World.h"
#include "GameFramework/PlayerController.h"
#include "GangLifeCharacter.h"
#include "Kismet/GameplayStatics.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "UObject/ConstructorHelpers.h"

AStreetPerson::AStreetPerson()
{
	PrimaryActorTick.bCanEverTick = true;

	Capsule = CreateDefaultSubobject<UCapsuleComponent>(TEXT("Capsule"));
	Capsule->InitCapsuleSize(34.f, 90.f);
	Capsule->SetCollisionProfileName(TEXT("Pawn"));
	Capsule->SetCollisionResponseToChannel(ECC_Visibility, ECR_Block);
	SetRootComponent(Capsule);

	static ConstructorHelpers::FObjectFinder<UStaticMesh> Cylinder(TEXT("/Engine/BasicShapes/Cylinder.Cylinder"));
	static ConstructorHelpers::FObjectFinder<UStaticMesh> Sphere(TEXT("/Engine/BasicShapes/Sphere.Sphere"));
	static ConstructorHelpers::FObjectFinder<UMaterialInterface> Mat(TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
	BaseMaterial = Mat.Object;

	Body = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("Body"));
	Body->SetupAttachment(Capsule);
	Body->SetStaticMesh(Cylinder.Object);
	Body->SetRelativeLocation(FVector(0, 0, -16.f));
	Body->SetRelativeScale3D(FVector(0.42f, 0.34f, 1.45f));
	Body->SetCollisionEnabled(ECollisionEnabled::NoCollision);

	Head = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("Head"));
	Head->SetupAttachment(Capsule);
	Head->SetStaticMesh(Sphere.Object);
	Head->SetRelativeLocation(FVector(0, 0, 73.f));
	Head->SetRelativeScale3D(FVector(0.24f));
	Head->SetCollisionEnabled(ECollisionEnabled::NoCollision);

	NamePlate = CreateDefaultSubobject<UTextRenderComponent>(TEXT("NamePlate"));
	NamePlate->SetupAttachment(Capsule);
	NamePlate->SetRelativeLocation(FVector(0, 0, 118.f));
	NamePlate->SetWorldSize(16.f);
	NamePlate->SetHorizontalAlignment(EHTA_Center);
}

void AStreetPerson::Setup(const FString& InPersonId, const FString& InName, int32 InRank, const FString& InOrg, const FLinearColor& Clothes)
{
	PersonId = InPersonId;
	PersonName = InName;
	Rank = InRank;
	Org = InOrg;
	UMaterialInstanceDynamic* BodyMat = UMaterialInstanceDynamic::Create(BaseMaterial, this);
	BodyMat->SetVectorParameterValue(TEXT("Color"), Clothes);
	Body->SetMaterial(0, BodyMat);
	UMaterialInstanceDynamic* Skin = UMaterialInstanceDynamic::Create(BaseMaterial, this);
	Skin->SetVectorParameterValue(TEXT("Color"), FLinearColor(0.23f, 0.13f, 0.08f));
	Head->SetMaterial(0, Skin);
	NamePlate->SetText(FText::FromString(FString::Printf(TEXT("%s - rank %d"), *InName, InRank)));
	NamePlate->SetTextRenderColor(Org == TEXT("bellmont") ? FColor(220, 200, 255) : FColor(255, 120, 130));
}

bool AStreetPerson::TakeHit()
{
	if (bDown) return false;
	bAlerted = true;
	if (--Health > 0) return false;
	Fall();
	return true;
}

void AStreetPerson::Fall()
{
	bDown = true;
	NamePlate->SetVisibility(false);
	Capsule->SetCollisionEnabled(ECollisionEnabled::NoCollision);
}

void AStreetPerson::Tick(float DeltaSeconds)
{
	Super::Tick(DeltaSeconds);

	if (bDown)
	{
		if (FallAlpha < 1.f)
		{
			FallAlpha = FMath::Min(1.f, FallAlpha + DeltaSeconds * 2.5f);
			SetActorRotation(FRotator(-90.f * FallAlpha, GetActorRotation().Yaw, 0.f));
			SetActorLocation(FVector(GetActorLocation().X, GetActorLocation().Y, FMath::Lerp(90.f, 25.f, FallAlpha)));
		}
		return;
	}

	ACharacter* Player = UGameplayStatics::GetPlayerCharacter(this, 0);
	if (!Player) return;
	const FVector ToPlayer = Player->GetActorLocation() - GetActorLocation();

	// name plates turn to face you
	NamePlate->SetWorldRotation(FRotator(0.f, ToPlayer.Rotation().Yaw + 180.f, 0.f));

	// opps who have been shot at shoot back at whoever is in their sights
	if (!bAlerted || Org == TEXT("bellmont")) return;
	SetActorRotation(FRotator(0.f, ToPlayer.Rotation().Yaw, 0.f));
	const float Dist = ToPlayer.Size();
	if (Dist > 4500.f) return;
	ShootClock -= DeltaSeconds;
	if (ShootClock > 0.f) return;
	ShootClock = FMath::FRandRange(0.9f, 1.8f);

	FHitResult Hit;
	FCollisionQueryParams Params(SCENE_QUERY_STAT(OppShot), false, this);
	const FVector From = GetActorLocation() + FVector(0, 0, 60.f);
	const bool bClear = !GetWorld()->LineTraceSingleByChannel(Hit, From, Player->GetActorLocation() + FVector(0, 0, 50.f), ECC_Visibility, Params) || Hit.GetActor() == Player;
	if (!bClear) return;
	const float HitChance = FMath::Clamp(0.45f - Dist / 12000.f, 0.08f, 0.4f);
	if (AGangLifeCharacter* Me = Cast<AGangLifeCharacter>(Player))
	{
		Me->ShotAt(FMath::FRand() < HitChance, Org);
	}
}
