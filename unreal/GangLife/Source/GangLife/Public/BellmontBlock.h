#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "BellmontBlock.generated.h"

class UDirectionalLightComponent;
class UExponentialHeightFogComponent;
class UMaterialInterface;
class UPostProcessComponent;
class USkyAtmosphereComponent;
class USkyLightComponent;
class UStaticMesh;
class UStaticMeshComponent;

/**
 * The first Bellmont block, built in code as a blockout: Bellmont Ave, 1180 Bellmont Ave and its stoop,
 * Haddad Market on the corner, and the Bellmont Houses courtyard. Sky, sun, fog and Lumen lighting
 * come with it. The crew standing in the courtyard are the engine's real Bellmont members.
 * Final art (Megascans, MetaHumans) replaces the boxes piece by piece; positions stay.
 */
UCLASS()
class GANGLIFE_API ABellmontBlock : public AActor
{
	GENERATED_BODY()

public:
	ABellmontBlock();
	static FVector PlayerStartLocation() { return FVector(0.f, -1700.f, 120.f); }

protected:
	virtual void BeginPlay() override;
	virtual void EndPlay(const EEndPlayReason::Type Reason) override;

private:
	void Build();
	UStaticMeshComponent* Box(const FVector& Center, const FVector& SizeCm, const FLinearColor& Color, float Yaw = 0.f);
	UStaticMeshComponent* Shape(UStaticMesh* Mesh, const FVector& Center, const FVector& Scale, const FLinearColor& Color);
	void Label(const FString& Text, const FVector& At, float Yaw, const FColor& Color, float Size = 70.f);
	void Lamp(const FVector& Base);
	void Rowhouse(float X, float Width, float Height, const FLinearColor& Brick, bool bHome);

	UFUNCTION() void OnLifeReady(bool bOk, const FString& Error);
	void PlaceCrew();

	UPROPERTY(VisibleAnywhere) TObjectPtr<USceneComponent> Root;
	UPROPERTY(VisibleAnywhere) TObjectPtr<UDirectionalLightComponent> Sun;
	UPROPERTY(VisibleAnywhere) TObjectPtr<USkyAtmosphereComponent> Sky;
	UPROPERTY(VisibleAnywhere) TObjectPtr<USkyLightComponent> SkyLight;
	UPROPERTY(VisibleAnywhere) TObjectPtr<UExponentialHeightFogComponent> Fog;
	UPROPERTY(VisibleAnywhere) TObjectPtr<UPostProcessComponent> Post;

	UPROPERTY() TObjectPtr<UStaticMesh> CubeMesh;
	UPROPERTY() TObjectPtr<UStaticMesh> CylinderMesh;
	UPROPERTY() TObjectPtr<UStaticMesh> SphereMesh;
	UPROPERTY() TObjectPtr<UMaterialInterface> BaseMaterial;
	UPROPERTY() TArray<TObjectPtr<USceneComponent>> CrewParts;
};
