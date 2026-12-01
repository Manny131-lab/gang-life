#pragma once

#include "CoreMinimal.h"
#include "GameFramework/HUD.h"
#include "GangLifeHUD.generated.h"

/** Draws the engine's numbers on screen: who you are, money, the week, your crew, cases. */
UCLASS()
class GANGLIFE_API AGangLifeHUD : public AHUD
{
	GENERATED_BODY()

public:
	virtual void DrawHUD() override;

	/** A line of text from the engine shown for a few seconds. */
	void ShowNotice(const FString& Text);

private:
	void Line(const FString& Text, float X, float& Y, const FLinearColor& Color, float Scale = 1.f);

	FString Notice;
	double NoticeUntil = 0.0;
};
