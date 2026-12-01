#include "BellmontBlock.h"

#include "Components/DirectionalLightComponent.h"
#include "Components/ExponentialHeightFogComponent.h"
#include "Components/PointLightComponent.h"
#include "Components/PostProcessComponent.h"
#include "Components/SkyAtmosphereComponent.h"
#include "Components/SkyLightComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Components/TextRenderComponent.h"
#include "Dom/JsonObject.h"
#include "Engine/GameInstance.h"
#include "Engine/StaticMesh.h"
#include "GangLifeEngineSubsystem.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Serialization/JsonReader.h"
#include "Serialization/JsonSerializer.h"
#include "UObject/ConstructorHelpers.h"

// Layout, in centimetres. Bellmont Ave runs along X. The 1180 Bellmont Ave stoop is at X = 0 on the
// north side; Haddad Market is on the corner of the cross street; the Bellmont Houses are across the avenue.
namespace Layout
{
	constexpr float RoadHalf = 600.f;      // 12 m of road
	constexpr float WalkOuter = 1000.f;    // 4 m sidewalks
	constexpr float CrossX = 5000.f;       // cross street centre
	constexpr float AveFrom = -9000.f;
	constexpr float AveTo = 30000.f;       // the avenue keeps going east toward Rook Street
}

namespace Palette
{
	const FLinearColor Asphalt(0.035f, 0.035f, 0.04f);
	const FLinearColor Concrete(0.30f, 0.29f, 0.28f);
	const FLinearColor Curb(0.42f, 0.41f, 0.40f);
	const FLinearColor Ground(0.10f, 0.09f, 0.08f);
	const FLinearColor Window(0.02f, 0.03f, 0.05f);
	const FLinearColor Lit(0.9f, 0.62f, 0.3f);
	const FLinearColor Trim(0.12f, 0.11f, 0.10f);
	const FLinearColor Metal(0.08f, 0.08f, 0.09f);
	const FLinearColor Yellow(0.85f, 0.62f, 0.05f);
}

ABellmontBlock::ABellmontBlock()
{
	PrimaryActorTick.bCanEverTick = false;
	Root = CreateDefaultSubobject<USceneComponent>(TEXT("Root"));
	SetRootComponent(Root);

	// late afternoon: low warm sun, long shadows down the avenue
	Sun = CreateDefaultSubobject<UDirectionalLightComponent>(TEXT("Sun"));
	Sun->SetupAttachment(Root);
	Sun->SetMobility(EComponentMobility::Movable);
	Sun->SetRelativeRotation(FRotator(-22.f, 128.f, 0.f));
	Sun->SetIntensity(9.f);
	Sun->SetLightColor(FLinearColor(1.f, 0.85f, 0.7f));
	Sun->SetAtmosphereSunLight(true);
	Sun->SetDynamicShadowCascades(4);

	Sky = CreateDefaultSubobject<USkyAtmosphereComponent>(TEXT("Sky"));
	Sky->SetupAttachment(Root);

	SkyLight = CreateDefaultSubobject<USkyLightComponent>(TEXT("SkyLight"));
	SkyLight->SetupAttachment(Root);
	SkyLight->SetMobility(EComponentMobility::Movable);
	SkyLight->bRealTimeCapture = true;
	SkyLight->SetIntensity(1.f);

	Fog = CreateDefaultSubobject<UExponentialHeightFogComponent>(TEXT("Fog"));
	Fog->SetupAttachment(Root);
	Fog->SetFogDensity(0.012f);
	Fog->SetFogHeightFalloff(0.15f);
	Fog->SetVolumetricFog(true);

	Post = CreateDefaultSubobject<UPostProcessComponent>(TEXT("Post"));
	Post->SetupAttachment(Root);
	Post->bUnbound = true;
	Post->Settings.bOverride_BloomIntensity = true;
	Post->Settings.BloomIntensity = 0.5f;
	Post->Settings.bOverride_VignetteIntensity = true;
	Post->Settings.VignetteIntensity = 0.35f;

	static ConstructorHelpers::FObjectFinder<UStaticMesh> Cube(TEXT("/Engine/BasicShapes/Cube.Cube"));
	static ConstructorHelpers::FObjectFinder<UStaticMesh> Cylinder(TEXT("/Engine/BasicShapes/Cylinder.Cylinder"));
	static ConstructorHelpers::FObjectFinder<UStaticMesh> Sphere(TEXT("/Engine/BasicShapes/Sphere.Sphere"));
	static ConstructorHelpers::FObjectFinder<UMaterialInterface> Mat(TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
	CubeMesh = Cube.Object;
	CylinderMesh = Cylinder.Object;
	SphereMesh = Sphere.Object;
	BaseMaterial = Mat.Object;
}

void ABellmontBlock::BeginPlay()
{
	Super::BeginPlay();
	Build();
	if (UGangLifeEngineSubsystem* Engine = GetGameInstance()->GetSubsystem<UGangLifeEngineSubsystem>())
	{
		Engine->OnLifeReady.AddDynamic(this, &ABellmontBlock::OnLifeReady);
		if (Engine->HasLife()) PlaceCrew();
	}
}

void ABellmontBlock::EndPlay(const EEndPlayReason::Type Reason)
{
	if (UGameInstance* GI = GetGameInstance())
	{
		if (UGangLifeEngineSubsystem* Engine = GI->GetSubsystem<UGangLifeEngineSubsystem>()) Engine->OnLifeReady.RemoveDynamic(this, &ABellmontBlock::OnLifeReady);
	}
	Super::EndPlay(Reason);
}

UStaticMeshComponent* ABellmontBlock::Shape(UStaticMesh* Mesh, const FVector& Center, const FVector& Scale, const FLinearColor& Color)
{
	UStaticMeshComponent* C = NewObject<UStaticMeshComponent>(this);
	C->SetStaticMesh(Mesh);
	C->SetupAttachment(Root);
	C->SetRelativeLocation(Center);
	C->SetRelativeScale3D(Scale);
	UMaterialInstanceDynamic* M = UMaterialInstanceDynamic::Create(BaseMaterial, C);
	M->SetVectorParameterValue(TEXT("Color"), Color);
	C->SetMaterial(0, M);
	C->RegisterComponent();
	AddInstanceComponent(C);
	return C;
}

UStaticMeshComponent* ABellmontBlock::Box(const FVector& Center, const FVector& SizeCm, const FLinearColor& Color, float Yaw)
{
	UStaticMeshComponent* C = Shape(CubeMesh, Center, SizeCm / 100.f, Color);
	if (Yaw != 0.f) C->SetRelativeRotation(FRotator(0.f, Yaw, 0.f));
	return C;
}

void ABellmontBlock::Label(const FString& Text, const FVector& At, float Yaw, const FColor& Color, float Size)
{
	UTextRenderComponent* T = NewObject<UTextRenderComponent>(this);
	T->SetupAttachment(Root);
	T->SetRelativeLocation(At);
	T->SetRelativeRotation(FRotator(0.f, Yaw, 0.f));
	T->SetText(FText::FromString(Text));
	T->SetTextRenderColor(Color);
	T->SetWorldSize(Size);
	T->SetHorizontalAlignment(EHTA_Center);
	T->SetVerticalAlignment(EVRTA_TextCenter);
	T->RegisterComponent();
	AddInstanceComponent(T);
}

void ABellmontBlock::Lamp(const FVector& Base)
{
	Shape(CylinderMesh, Base + FVector(0, 0, 300), FVector(0.14f, 0.14f, 6.f), Palette::Metal);
	const float Arm = Base.Y > 0 ? -90.f : 90.f; // arms reach over the road
	Box(Base + FVector(0, Arm * 0.5f, 590), FVector(20, 110, 10), Palette::Metal);
	Box(Base + FVector(0, Arm, 580), FVector(40, 50, 14), Palette::Lit);
	UPointLightComponent* L = NewObject<UPointLightComponent>(this);
	L->SetupAttachment(Root);
	L->SetRelativeLocation(Base + FVector(0, Arm, 560));
	L->SetMobility(EComponentMobility::Movable);
	L->SetIntensity(2500.f);
	L->SetAttenuationRadius(1400.f);
	L->SetLightColor(FLinearColor(1.f, 0.7f, 0.4f));
	L->SetCastShadows(false);
	L->RegisterComponent();
	AddInstanceComponent(L);
}

void ABellmontBlock::Rowhouse(float X, float Width, float Height, const FLinearColor& Brick, bool bHome)
{
	const float Front = Layout::WalkOuter;
	const float Depth = 1400.f;
	Box(FVector(X, Front + Depth * 0.5f, Height * 0.5f), FVector(Width - 8.f, Depth, Height), Brick);
	Box(FVector(X, Front - 12.f, Height - 25.f), FVector(Width, 40.f, 50.f), Palette::Trim); // cornice
	const int32 Floors = FMath::Max(2, FMath::FloorToInt((Height - 120.f) / 320.f));
	for (int32 F = 0; F < Floors; ++F)
	{
		const float Z = 380.f + F * 320.f;
		for (int32 Col = 0; Col < 2; ++Col)
		{
			const float WX = X + (Col == 0 ? -Width * 0.22f : Width * 0.22f);
			if (F == 0 && Col == 0) continue; // the door goes here
			const bool bLit = ((FMath::FloorToInt(X) / 100 + F + Col) % 4) == 0;
			Box(FVector(WX, Front - 4.f, Z), FVector(110.f, 10.f, 170.f), bLit ? Palette::Lit * 0.6f : Palette::Window);
			Box(FVector(WX, Front - 10.f, Z - 95.f), FVector(130.f, 18.f, 12.f), Palette::Curb); // sill
		}
	}
	const float DoorX = X - Width * 0.22f;
	Box(FVector(DoorX, Front - 4.f, 215.f), FVector(110.f, 10.f, 230.f), FLinearColor(0.09f, 0.05f, 0.03f));
	// stoop: steps up from the sidewalk to the door
	for (int32 S = 0; S < 4; ++S)
	{
		const float H = 25.f * (S + 1);
		Box(FVector(DoorX, Front - 140.f + S * 32.f, H * 0.5f + 15.f), FVector(170.f, 140.f - S * 32.f, H), Palette::Concrete);
	}
	if (bHome)
	{
		Label(TEXT("1180"), FVector(DoorX, Front - 12.f, 360.f), -90.f, FColor(235, 225, 200), 40.f);
	}
}

void ABellmontBlock::Build()
{
	using namespace Layout;
	const float AveLen = AveTo - AveFrom;
	const float AveMid = (AveTo + AveFrom) * 0.5f;

	// ground, road, sidewalks
	Box(FVector(AveMid, 0, -10), FVector(AveLen + 20000.f, 40000.f, 20.f), Palette::Ground);
	Box(FVector(AveMid, 0, -1), FVector(AveLen, RoadHalf * 2.f, 2.f), Palette::Asphalt);
	for (float S : { 1.f, -1.f })
	{
		const float WalkMid = S * (RoadHalf + WalkOuter) * 0.5f;
		Box(FVector(AveMid, WalkMid, 7.5f), FVector(AveLen, WalkOuter - RoadHalf, 15.f), Palette::Concrete);
		Box(FVector(AveMid, S * (RoadHalf + 8.f), 8.f), FVector(AveLen, 16.f, 16.f), Palette::Curb);
	}
	for (float X = AveFrom + 200.f; X < AveTo; X += 900.f) // dashed centre line
	{
		Box(FVector(X, 0, 0.5f), FVector(450.f, 14.f, 1.f), Palette::Yellow);
	}

	// the cross street north, past Haddad Market
	Box(FVector(CrossX, 6000.f + RoadHalf, -0.5f), FVector(RoadHalf * 2.f, 12000.f, 2.f), Palette::Asphalt);
	for (float S : { 1.f, -1.f })
	{
		Box(FVector(CrossX + S * (RoadHalf + 200.f), 6000.f + WalkOuter, 7.5f), FVector(400.f, 12000.f, 15.f), Palette::Concrete);
	}
	Box(FVector(CrossX, RoadHalf + 200.f, 0.6f), FVector(RoadHalf * 2.f, 300.f, 1.f), FLinearColor(0.5f, 0.5f, 0.5f)); // crosswalk band

	// north side of Bellmont Ave: the rowhouses, 1180 at X = 0
	const FLinearColor Bricks[] = {
		FLinearColor(0.28f, 0.09f, 0.06f), FLinearColor(0.22f, 0.11f, 0.08f), FLinearColor(0.33f, 0.14f, 0.09f),
		FLinearColor(0.18f, 0.12f, 0.10f), FLinearColor(0.30f, 0.20f, 0.14f) };
	int32 I = 0;
	for (float X = -8400.f; X <= 2400.f; X += 600.f, ++I)
	{
		const float H = 950.f + ((I * 37) % 4) * 110.f;
		Rowhouse(X, 600.f, H, Bricks[I % 5], FMath::IsNearlyZero(X));
	}
	for (float X = 6400.f; X <= 12000.f; X += 600.f, ++I)
	{
		Rowhouse(X, 600.f, 950.f + ((I * 37) % 4) * 110.f, Bricks[I % 5], false);
	}

	// Haddad Market, on the corner
	{
		const float X0 = 2800.f, X1 = CrossX - RoadHalf - 420.f;
		const float MX = (X0 + X1) * 0.5f, W = X1 - X0;
		Box(FVector(MX, WalkOuter + 700.f, 420.f), FVector(W, 1400.f, 840.f), FLinearColor(0.36f, 0.33f, 0.28f));
		Box(FVector(MX, WalkOuter - 5.f, 170.f), FVector(W - 120.f, 10.f, 260.f), FLinearColor(0.05f, 0.08f, 0.1f)); // store glass
		Box(FVector(MX, WalkOuter - 70.f, 330.f), FVector(W, 140.f, 12.f), FLinearColor(0.05f, 0.35f, 0.12f)); // awning
		Box(FVector(MX, WalkOuter - 8.f, 430.f), FVector(W * 0.8f, 10.f, 110.f), FLinearColor(0.08f, 0.08f, 0.08f)); // sign board
		Label(TEXT("HADDAD MARKET"), FVector(MX, WalkOuter - 16.f, 430.f), -90.f, FColor(255, 209, 102), 75.f);
		Label(TEXT("GROCERY  DELI  ATM"), FVector(MX, WalkOuter - 16.f, 245.f), -90.f, FColor(240, 240, 230), 28.f);
	}

	// south side: the Bellmont Houses around their courtyard
	const float FenceY = -WalkOuter - 200.f;
	Box(FVector(0, -3600.f, 1.f), FVector(9000.f, 4800.f, 2.f), FLinearColor(0.24f, 0.23f, 0.22f)); // courtyard concrete
	for (float S : { -1.f, 1.f })
	{
		Box(FVector(S * 2650.f, FenceY, 110.f), FVector(3700.f, 6.f, 220.f), Palette::Metal); // fence
		Box(FVector(S * 800.f, FenceY, 140.f), FVector(30.f, 30.f, 280.f), Palette::Metal);   // gate posts
	}
	Label(TEXT("BELLMONT HOUSES"), FVector(0, FenceY + 10.f, 330.f), 90.f, FColor(200, 160, 255), 60.f);

	struct FTower { FVector Center; FVector Size; };
	const FTower Towers[] = {
		{ FVector(-3300.f, -3900.f, 0.f), FVector(1800.f, 2600.f, 3300.f) },
		{ FVector(3300.f, -3900.f, 0.f), FVector(1800.f, 2600.f, 3300.f) },
		{ FVector(0.f, -6400.f, 0.f), FVector(4600.f, 1600.f, 3900.f) },
	};
	for (const FTower& T : Towers)
	{
		Box(T.Center + FVector(0, 0, T.Size.Z * 0.5f), T.Size, FLinearColor(0.30f, 0.13f, 0.09f));
		Box(T.Center + FVector(0, 0, T.Size.Z + 40.f), T.Size + FVector(40, 40, -T.Size.Z + 80.f), Palette::Trim);
		// windows on the faces that look into the courtyard
		const bool bBack = T.Center.Y < -6000.f;
		const int32 Floors = FMath::FloorToInt(T.Size.Z / 300.f) - 1;
		const float FaceLen = bBack ? T.Size.X : T.Size.Y;
		const int32 Cols = FMath::FloorToInt(FaceLen / 380.f);
		for (int32 F = 0; F < Floors; ++F)
		{
			for (int32 Col = 0; Col < Cols; ++Col)
			{
				const float Along = -FaceLen * 0.5f + (Col + 0.5f) * (FaceLen / Cols);
				const bool bLit = ((F * 7 + Col * 3) % 5) == 0;
				const FLinearColor C = bLit ? Palette::Lit * 0.5f : Palette::Window;
				const float Z = 260.f + F * 300.f;
				if (bBack)
				{
					Box(FVector(T.Center.X + Along, T.Center.Y + T.Size.Y * 0.5f + 4.f, Z), FVector(140.f, 10.f, 160.f), C);
				}
				else
				{
					const float FaceX = T.Center.X + (T.Center.X < 0 ? 1.f : -1.f) * (T.Size.X * 0.5f + 4.f);
					Box(FVector(FaceX, T.Center.Y + Along, Z), FVector(10.f, 140.f, 160.f), C);
				}
			}
		}
	}

	// benches and a dumpster in the courtyard
	for (float X : { -900.f, 900.f })
	{
		Box(FVector(X, -2900.f, 45.f), FVector(220.f, 60.f, 10.f), FLinearColor(0.25f, 0.16f, 0.08f));
		Box(FVector(X, -2900.f, 22.f), FVector(200.f, 50.f, 44.f), Palette::Metal);
	}
	Box(FVector(-1900.f, -5300.f, 70.f), FVector(300.f, 160.f, 140.f), FLinearColor(0.05f, 0.18f, 0.08f));

	// street lamps both sides
	for (float X = AveFrom + 600.f; X < 14000.f; X += 2400.f)
	{
		Lamp(FVector(X, RoadHalf + 60.f, 15.f));
		Lamp(FVector(X + 1200.f, -RoadHalf - 60.f, 15.f));
	}

	// street sign at the corner
	Shape(CylinderMesh, FVector(CrossX - RoadHalf - 80.f, RoadHalf + 80.f, 160.f), FVector(0.07f, 0.07f, 3.2f), Palette::Metal);
	Box(FVector(CrossX - RoadHalf - 80.f, RoadHalf + 80.f, 330.f), FVector(160.f, 4.f, 34.f), FLinearColor(0.02f, 0.25f, 0.1f));
	Label(TEXT("Bellmont Ave"), FVector(CrossX - RoadHalf - 80.f, RoadHalf + 76.f, 330.f), -90.f, FColor::White, 22.f);
}

void ABellmontBlock::OnLifeReady(bool bOk, const FString& Error)
{
	if (bOk) PlaceCrew();
}

void ABellmontBlock::PlaceCrew()
{
	for (USceneComponent* C : CrewParts) if (C) C->DestroyComponent();
	CrewParts.Reset();

	UGangLifeEngineSubsystem* Engine = GetGameInstance()->GetSubsystem<UGangLifeEngineSubsystem>();
	if (!Engine) return;
	TSharedPtr<FJsonObject> R;
	TSharedRef<TJsonReader<>> Reader = TJsonReaderFactory<>::Create(Engine->Call(TEXT("crewMembers"), TEXT("{\"org\":\"bellmont\"}")));
	if (!FJsonSerializer::Deserialize(Reader, R) || !R.IsValid()) return;
	const TArray<TSharedPtr<FJsonValue>>* People = nullptr;
	if (!R->TryGetArrayField(TEXT("people"), People)) return;

	struct FMember { FString Name; int32 Rank; };
	TArray<FMember> Crew;
	for (const TSharedPtr<FJsonValue>& V : *People)
	{
		const TSharedPtr<FJsonObject>* P = nullptr;
		if (!V->TryGetObject(P) || !P) continue;
		FMember M;
		(*P)->TryGetStringField(TEXT("name"), M.Name);
		(*P)->TryGetNumberField(TEXT("rank"), M.Rank);
		Crew.Add(M);
	}
	Crew.Sort([](const FMember& A, const FMember& B) { return A.Rank > B.Rank; });

	// standing in a loose half circle in the courtyard, facing the gate
	const int32 N = FMath::Min(Crew.Num(), 6);
	const FLinearColor Clothes[] = { FLinearColor(0.03f, 0.03f, 0.04f), FLinearColor(0.2f, 0.08f, 0.3f), FLinearColor(0.12f, 0.12f, 0.13f), FLinearColor(0.25f, 0.22f, 0.18f) };
	for (int32 K = 0; K < N; ++K)
	{
		const float A = FMath::DegreesToRadians(-150.f + K * (120.f / FMath::Max(1, N - 1)));
		const FVector At(FMath::Cos(A) * 520.f, -2700.f + FMath::Sin(A) * 420.f, 0.f);
		CrewParts.Add(Shape(CylinderMesh, At + FVector(0, 0, 74.f), FVector(0.42f, 0.34f, 1.45f), Clothes[K % 4]));
		CrewParts.Add(Shape(SphereMesh, At + FVector(0, 0, 163.f), FVector(0.24f), FLinearColor(0.23f, 0.13f, 0.08f)));
		UTextRenderComponent* T = NewObject<UTextRenderComponent>(this);
		T->SetupAttachment(Root);
		T->SetRelativeLocation(At + FVector(0, 0, 205.f));
		T->SetRelativeRotation(FRotator(0.f, 90.f, 0.f));
		T->SetText(FText::FromString(FString::Printf(TEXT("%s - rank %d"), *Crew[K].Name, Crew[K].Rank)));
		T->SetTextRenderColor(FColor(220, 200, 255));
		T->SetWorldSize(18.f);
		T->SetHorizontalAlignment(EHTA_Center);
		T->RegisterComponent();
		AddInstanceComponent(T);
		CrewParts.Add(T);
	}
}
