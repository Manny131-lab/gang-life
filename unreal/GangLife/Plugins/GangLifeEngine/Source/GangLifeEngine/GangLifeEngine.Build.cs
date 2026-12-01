using System.IO;
using UnrealBuildTool;

public class GangLifeEngine : ModuleRules
{
	public GangLifeEngine(ReadOnlyTargetRules Target) : base(Target)
	{
		PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;
		PublicDependencyModuleNames.AddRange(new string[] { "Core", "CoreUObject", "Engine" });
		PrivateDependencyModuleNames.AddRange(new string[] { "Json" });

		// QuickJS, prebuilt per platform (see Source/ThirdParty/quickjs/README.md)
		string Qjs = Path.Combine(PluginDirectory, "Source", "ThirdParty", "quickjs");
		PrivateIncludePaths.Add(Path.Combine(Qjs, "include"));
		if (Target.Platform == UnrealTargetPlatform.Mac)
		{
			PublicAdditionalLibraries.Add(Path.Combine(Qjs, "lib", "Mac", "libquickjs.a"));
		}
		else if (Target.Platform == UnrealTargetPlatform.Win64)
		{
			PublicAdditionalLibraries.Add(Path.Combine(Qjs, "lib", "Win64", "quickjs.lib"));
		}
	}
}
