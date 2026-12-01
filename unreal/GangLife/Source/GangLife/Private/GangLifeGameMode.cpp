#include "GangLifeGameMode.h"

#include "BellmontBlock.h"
#include "Engine/GameInstance.h"
#include "Engine/World.h"
#include "GameFramework/PlayerStart.h"
#include "GangLifeCharacter.h"
#include "GangLifeEngineSubsystem.h"
#include "GangLifeHUD.h"
#include "StreetDirector.h"
#include "Misc/DateTime.h"

AGangLifeGameMode::AGangLifeGameMode()
{
	DefaultPawnClass = AGangLifeCharacter::StaticClass();
	HUDClass = AGangLifeHUD::StaticClass();
}

void AGangLifeGameMode::InitGame(const FString& MapName, const FString& Options, FString& ErrorMessage)
{
	Super::InitGame(MapName, Options, ErrorMessage);
	UWorld* World = GetWorld();
	FActorSpawnParameters Params;
	Params.SpawnCollisionHandlingOverride = ESpawnActorCollisionHandlingMethod::AlwaysSpawn;
	World->SpawnActor<ABellmontBlock>(ABellmontBlock::StaticClass(), FTransform::Identity, Params);
	World->SpawnActor<AStreetDirector>(AStreetDirector::StaticClass(), FTransform::Identity, Params);
	// in the Bellmont Houses courtyard, facing the avenue
	Start = World->SpawnActor<APlayerStart>(APlayerStart::StaticClass(), FTransform(FRotator(0.f, 90.f, 0.f), ABellmontBlock::PlayerStartLocation()), Params);
}

AActor* AGangLifeGameMode::ChoosePlayerStart_Implementation(AController* Player)
{
	return Start ? Start.Get() : Super::ChoosePlayerStart_Implementation(Player);
}

void AGangLifeGameMode::BeginPlay()
{
	Super::BeginPlay();
	UGangLifeEngineSubsystem* Engine = GetGameInstance()->GetSubsystem<UGangLifeEngineSubsystem>();
	if (Engine && Engine->IsBooted() && !Engine->HasLife())
	{
		Engine->StartStreetLife(static_cast<int32>(FDateTime::Now().GetTicks() % 2000000000));
	}
}
