#pragma once

#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "GangLifeGameMode.generated.h"

class APlayerStart;

/** Builds the Bellmont block, puts you on it, and asks the engine for a life starting at 18. */
UCLASS()
class GANGLIFE_API AGangLifeGameMode : public AGameModeBase
{
	GENERATED_BODY()

public:
	AGangLifeGameMode();
	virtual void InitGame(const FString& MapName, const FString& Options, FString& ErrorMessage) override;
	virtual AActor* ChoosePlayerStart_Implementation(AController* Player) override;
	virtual void BeginPlay() override;

private:
	UPROPERTY() TObjectPtr<APlayerStart> Start;
};
