import unreal as u,traceback
try:
 e=u.EditorAssetLibrary
 def new(n,t,f):return e.load_asset('/Game/Night/'+n) if e.does_asset_exist('/Game/Night/'+n) else u.AssetToolsHelpers.get_asset_tools().create_asset(n,'/Game/Night',t,f)
 mat=new('M_Cast',u.Material,u.MaterialFactoryNew())
 ml=u.MaterialEditingLibrary
 ml.delete_all_material_expressions(mat)
 mat.set_editor_property('two_sided',True)
 node=ml.create_material_expression(mat,u.MaterialExpressionVertexColor,-350,0)
 assert ml.connect_material_property(node,'',u.MaterialProperty.MP_BASE_COLOR)
 ml.recompile_material(mat);e.save_loaded_asset(mat)
 fac=u.BlueprintFactory();fac.set_editor_property('parent_class',u.Actor)
 bp=new('BP_Part',u.Blueprint,fac)
 sub=u.get_engine_subsystem(u.SubobjectDataSubsystem)
 handles=sub.k2_gather_subobject_data_for_blueprint(bp)
 if len(handles)<3:
    h,err=sub.add_new_subobject(u.AddNewSubobjectParams(parent_handle=handles[-1],new_class=u.ProceduralMeshComponent,blueprint_context=bp))
    u.log('CHECK '+str(err))
 u.BlueprintEditorLibrary.compile_blueprint(bp);e.save_loaded_asset(bp)
 a=u.get_editor_subsystem(u.EditorActorSubsystem).spawn_actor_from_class(bp.generated_class(),u.Vector(0,0,0))
 c=a.get_component_by_class(u.ProceduralMeshComponent)
 u.log('CHECK '+str(c))
 u.log('CHECK '+str(c.create_mesh_section_linear_color.__doc__))
 c.create_mesh_section_linear_color(0,[u.Vector(0,0,0),u.Vector(100,0,0),u.Vector(0,0,100)],[0,1,2],[],[],[],[],[],[u.LinearColor(1,0,0,1)]*3,[],False,True)
 c.set_material(0,mat)
 u.log('CHECK '+str(c.get_num_sections()))
except Exception:u.log_error(traceback.format_exc())
u.SystemLibrary.quit_editor()
