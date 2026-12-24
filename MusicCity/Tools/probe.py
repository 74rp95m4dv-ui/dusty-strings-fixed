import unreal as u
from pathlib import Path
p=Path(__file__).resolve().parents[1]
with (p/'probe.txt').open('w') as f:
    for type_name in ('AutomationLibrary','LevelEditorSubsystem','EditorLoadingAndSavingUtils','GeometryScriptSimpleMeshBuffers','GeometryScript_MeshPrimitiveFunctions','GeometryScript_AssetUtils','EditorLevelLibrary','FbxImportUI','EditorPythonScripting','SceneCaptureComponent2D','RenderingLibrary','CameraActor','EditorActorSubsystem','MaterialEditingLibrary'):
        cls=getattr(u,type_name,None)
        print(type_name,[k for k in dir(cls) if not k.startswith('_')],file=f)
    print(u.AutomationLibrary.take_high_res_screenshot.__doc__,file=f)
    print([k for k in dir(u) if 'screenshot' in k.lower() or 'keep_python' in k or 'viewport' in k.lower()],file=f)
u.log('MUSICCITY ready')
