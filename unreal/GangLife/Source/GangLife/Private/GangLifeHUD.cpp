#include "GangLifeHUD.h"

#include "Engine/Canvas.h"
#include "Engine/Engine.h"
#include "Engine/Font.h"
#include "Engine/GameInstance.h"
#include "GangLifeEngineSubsystem.h"

namespace
{
	const FLinearColor White(0.95f, 0.95f, 0.95f);
	const FLinearColor Dim(0.65f, 0.65f, 0.7f);
	const FLinearColor Money(0.43f, 0.89f, 0.6f);
	const FLinearColor Warn(1.f, 0.36f, 0.4f);
	const FLinearColor Crew(0.7f, 0.3f, 1.f);
}

void AGangLifeHUD::ShowNotice(const FString& Text)
{
	Notice = Text;
	NoticeUntil = FPlatformTime::Seconds() + 6.0;
}

void AGangLifeHUD::Line(const FString& Text, float X, float& Y, const FLinearColor& Color, float Scale)
{
	UFont* Font = GEngine->GetMediumFont();
	float W = 0.f, H = 0.f;
	Canvas->StrLen(Font, Text, W, H);
	FCanvasTextItem Shadow(FVector2D(X + 1.5f, Y + 1.5f), FText::FromString(Text), Font, FLinearColor(0, 0, 0, 0.8f));
	Shadow.Scale = FVector2D(Scale, Scale);
	Canvas->DrawItem(Shadow);
	FCanvasTextItem Item(FVector2D(X, Y), FText::FromString(Text), Font, Color);
	Item.Scale = FVector2D(Scale, Scale);
	Canvas->DrawItem(Item);
	Y += H * Scale + 4.f;
}

void AGangLifeHUD::DrawHUD()
{
	Super::DrawHUD();
	if (!Canvas) return;

	UGangLifeEngineSubsystem* Engine = GetGameInstance() ? GetGameInstance()->GetSubsystem<UGangLifeEngineSubsystem>() : nullptr;
	const float X = 32.f;
	float Y = 28.f;

	if (!Engine || !Engine->IsBooted())
	{
		Line(TEXT("The Gang Life engine did not start."), X, Y, Warn, 1.2f);
		if (Engine) Line(Engine->GetLastError().Left(300), X, Y, Dim);
		return;
	}
	if (Engine->IsBusy() || !Engine->HasLife())
	{
		Line(TEXT("Harlow is waking up... the engine is living your first 18 years."), X, Y, White, 1.2f);
		return;
	}

	const FGangLifeStatus& H = Engine->GetHud();
	Line(FString::Printf(TEXT("%s, %d"), *H.Name, H.Age), X, Y, White, 1.4f);
	Line(FString::Printf(TEXT("$%lld cash"), H.Cash), X, Y, Money, 1.15f);
	Line(FString::Printf(TEXT("%s, week %d, %d"), *H.Month, H.Week, H.Year), X, Y, Dim);
	if (!H.OrgName.IsEmpty()) Line(FString::Printf(TEXT("%s (rank %d)"), *H.OrgName, H.Rank), X, Y, Crew);
	if (!H.Carrying.IsEmpty()) Line(FString::Printf(TEXT("Carrying: %s"), *H.Carrying), X, Y, Dim);
	if (H.Heat > 0) Line(FString::Printf(TEXT("Heat %d"), H.Heat), X, Y, H.Heat >= 60 ? Warn : Dim);
	if (H.OpenCases > 0) Line(FString::Printf(TEXT("%d open case%s"), H.OpenCases, H.OpenCases == 1 ? TEXT("") : TEXT("s")), X, Y, Warn);
	if (H.bDecisionWaiting) Line(TEXT("Something needs your decision."), X, Y, Warn);
	if (H.Jail > 0) Line(FString::Printf(TEXT("Locked up: %d"), H.Jail), X, Y, Warn);
	if (!H.bAlive) Line(TEXT("You are dead."), X, Y, Warn, 1.4f);

	// the latest journal line, bottom left
	if (H.Journal.Num() > 0)
	{
		float JY = Canvas->ClipY - 90.f;
		Line(H.Journal.Last().Left(160), X, JY, Dim);
	}
	float KY = Canvas->ClipY - 50.f;
	Line(TEXT("WASD move   Shift run   Space jump   N next week"), X, KY, Dim, 0.85f);

	if (!Notice.IsEmpty() && FPlatformTime::Seconds() < NoticeUntil)
	{
		float NY = Canvas->ClipY * 0.72f;
		float W = 0.f, Hh = 0.f;
		Canvas->StrLen(GEngine->GetMediumFont(), Notice.Left(160), W, Hh);
		Line(Notice.Left(160), (Canvas->ClipX - W * 1.1f) * 0.5f, NY, White, 1.1f);
	}
}
