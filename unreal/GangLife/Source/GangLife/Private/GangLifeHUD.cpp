#include "GangLifeHUD.h"

#include "Engine/Canvas.h"
#include "Engine/Engine.h"
#include "Engine/Font.h"
#include "Engine/GameInstance.h"
#include "Engine/Texture2D.h"
#include "GameFramework/PlayerController.h"
#include "GangLifeCharacter.h"
#include "GangLifeEngineSubsystem.h"
#include "StreetDirector.h"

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
	NoticeUntil = FPlatformTime::Seconds() + 4.0 + Text.Len() / 22.0;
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

	AGangLifeCharacter* Me = Cast<AGangLifeCharacter>(GetOwningPawn());
	const float CX = Canvas->ClipX * 0.5f, CY = Canvas->ClipY * 0.5f;

	// getting hit: the screen edges flash red
	if (Me && Me->GetHurtFlash() > 0.f)
	{
		FCanvasTileItem Red(FVector2D(0, 0), FVector2D(Canvas->ClipX, Canvas->ClipY), FLinearColor(0.6f, 0.f, 0.f, 0.35f * Me->GetHurtFlash()));
		Red.BlendMode = SE_BLEND_Translucent;
		Canvas->DrawItem(Red);
	}

	// crosshair and ammo while the gun is out
	if (Me && Me->IsGunDrawn())
	{
		const float Gap = Me->IsAiming() ? 3.f : 8.f, Len = 7.f;
		const FLinearColor C(1, 1, 1, 0.85f);
		DrawLine(CX - Gap - Len, CY, CX - Gap, CY, C, 1.5f);
		DrawLine(CX + Gap, CY, CX + Gap + Len, CY, C, 1.5f);
		DrawLine(CX, CY - Gap - Len, CX, CY - Gap, C, 1.5f);
		DrawLine(CX, CY + Gap, CX, CY + Gap + Len, C, 1.5f);
		float AY = Canvas->ClipY - 92.f;
		Line(Me->IsReloading() ? FString(TEXT("Reloading...")) : FString::Printf(TEXT("%d / 12"), Me->GetAmmo()), Canvas->ClipX - 170.f, AY, White, 1.3f);
	}
	else
	{
		DrawRect(FLinearColor(1, 1, 1, 0.6f), CX - 1.5f, CY - 1.5f, 3.f, 3.f);
	}

	// health bar, bottom right
	if (Me)
	{
		const float BW = 140.f, BX = Canvas->ClipX - 170.f, BY = Canvas->ClipY - 48.f;
		DrawRect(FLinearColor(0, 0, 0, 0.5f), BX, BY, BW, 8.f);
		DrawRect(Me->GetHealth() > 40 ? FLinearColor(0.43f, 0.89f, 0.6f, 0.9f) : Warn, BX, BY, BW * Me->GetHealth() / 100.f, 8.f);
	}

	// the job you're on, top right
	if (AStreetDirector* Director = AStreetDirector::Get(this))
	{
		if (!Director->ObjectiveTitle.IsEmpty())
		{
			float OY = 28.f;
			const float OX = Canvas->ClipX - 380.f;
			Line(Director->ObjectiveTitle, OX, OY, FLinearColor(1.f, 0.82f, 0.4f), 1.2f);
			Line(Director->ObjectiveDetail, OX, OY, White);
		}
	}

	// what E does right now
	if (Me)
	{
		const FString Prompt = Me->GetPrompt();
		if (!Prompt.IsEmpty())
		{
			float PW = 0.f, PH = 0.f;
			Canvas->StrLen(GEngine->GetMediumFont(), Prompt, PW, PH);
			float PY = CY + 60.f;
			Line(Prompt, CX - PW * 0.5f, PY, White);
		}
	}

	// the latest journal line, bottom left
	if (H.Journal.Num() > 0)
	{
		float JY = Canvas->ClipY - 90.f;
		Line(H.Journal.Last().Left(160), X, JY, Dim);
	}
	float KY = Canvas->ClipY - 50.f;
	Line(TEXT("WASD move   Shift run   E talk   Q gun   LMB shoot   RMB aim   R reload   N next week"), X, KY, Dim, 0.85f);

	// what the engine just said, wrapped, centre screen
	if (!Notice.IsEmpty() && FPlatformTime::Seconds() < NoticeUntil)
	{
		TArray<FString> Rows;
		FString Rest = Notice;
		while (Rest.Len() > 0 && Rows.Num() < 6)
		{
			int32 Cut = Rest.Len();
			if (Cut > 90)
			{
				Cut = 90;
				while (Cut > 40 && Rest[Cut] != TEXT(' ')) --Cut;
			}
			Rows.Add(Rest.Left(Cut).TrimStartAndEnd());
			Rest = Rest.Mid(Cut);
		}
		float NY = Canvas->ClipY * 0.68f;
		for (const FString& Row : Rows)
		{
			float W = 0.f, Hh = 0.f;
			Canvas->StrLen(GEngine->GetMediumFont(), Row, W, Hh);
			Line(Row, (Canvas->ClipX - W * 1.1f) * 0.5f, NY, White, 1.1f);
		}
	}
}
