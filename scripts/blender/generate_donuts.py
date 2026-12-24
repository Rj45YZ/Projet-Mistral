import bpy
import math
import random
import sys
from pathlib import Path
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / 'public' / 'models' / 'donuts' / 'blender'

VARIANTS = [
    {'slug': 'strawberry-dream', 'name': 'Strawberry Dream', 'seed': 17, 'dough': '#E5B36E', 'icing': '#F2A4B8', 'topping': 'sprinkles', 'colors': ['#F7D54A', '#F28CA0', '#70C9B5', '#7EA6E0', '#FFF4E0', '#D95D7A'], 'count': 78},
    {'slug': 'chocolate-explosion', 'name': 'Chocolate Explosion', 'seed': 29, 'dough': '#C98B4E', 'icing': '#2B1512', 'topping': 'chocolate', 'colors': ['#160A08', '#3B1D16', '#6B3828'], 'count': 46},
    {'slug': 'pistachio-cream', 'name': 'Pistachio Cream', 'seed': 41, 'dough': '#E2B77B', 'icing': '#B7D6A0', 'topping': 'pistachio', 'colors': ['#6E9B52', '#9AB87A', '#D5E4B5', '#4F743E'], 'count': 58},
    {'slug': 'cookies-cream', 'name': 'Cookies & Cream', 'seed': 53, 'dough': '#DFAE70', 'icing': '#FFF0D9', 'topping': 'cookie', 'colors': ['#2B1712', '#4A2A20', '#6B3828', '#F6EBDD'], 'count': 50},
    {'slug': 'salted-caramel', 'name': 'Salted Caramel', 'seed': 67, 'dough': '#D9A15E', 'icing': '#C78B50', 'topping': 'salt', 'colors': ['#FFF9F1', '#F6EBDD', '#E8D4B8'], 'count': 62, 'drizzle': '#8A4B32'},
    {'slug': 'blueberry-fantasy', 'name': 'Blueberry Fantasy', 'seed': 79, 'dough': '#DDB17A', 'icing': '#A99BD4', 'topping': 'fruit', 'colors': ['#625A9E', '#8C82C2', '#B7A9E0', '#4E5E9E'], 'count': 48},
]


def rgba(hex_color):
    value = hex_color.lstrip('#')
    return tuple(int(value[index:index + 2], 16) / 255 for index in (0, 2, 4)) + (1,)


def reset_scene():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    for collection in list(bpy.data.collections):
        if collection.name != 'Collection':
            bpy.data.collections.remove(collection)


def make_collection(name):
    collection = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(collection)
    return collection


def move_to_collection(obj, collection):
    for current in list(obj.users_collection):
        current.objects.unlink(obj)
    collection.objects.link(obj)


def make_material(name, color, roughness=0.5, metallic=0.0, coat=0.0, noise=False):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    nodes = material.node_tree.nodes
    links = material.node_tree.links
    shader = nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = rgba(color)
    shader.inputs['Roughness'].default_value = roughness
    shader.inputs['Metallic'].default_value = metallic
    if 'Coat Weight' in shader.inputs:
        shader.inputs['Coat Weight'].default_value = coat
    if 'Coat Roughness' in shader.inputs:
        shader.inputs['Coat Roughness'].default_value = 0.12
    if noise:
        texture = nodes.new('ShaderNodeTexNoise')
        texture.inputs['Scale'].default_value = 42
        texture.inputs['Detail'].default_value = 5
        texture.inputs['Roughness'].default_value = 0.72
        bump = nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = 0.24
        bump.inputs['Distance'].default_value = 0.055
        links.new(texture.outputs['Fac'], bump.inputs['Height'])
        links.new(bump.outputs['Normal'], shader.inputs['Normal'])
    return material


def mesh_object(name, vertices, faces, material, collection):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    collection.objects.link(obj)
    obj.data.materials.append(material)
    for polygon in mesh.polygons:
        polygon.use_smooth = True
    return obj


def major_radius(u, seed):
    return 1 + 0.026 * math.sin(3 * u + seed) + 0.014 * math.cos(5 * u - seed * 0.3)


def tube_radius(u, seed):
    return 0.42 * (1 + 0.055 * math.sin(2 * u + seed * 0.7) + 0.025 * math.cos(7 * u))


def surface_point(u, v, seed, offset=0):
    tube = tube_radius(u, seed) + offset
    ring = major_radius(u, seed) + tube * math.cos(v)
    irregular = 0.016 * math.sin(4 * u + 3 * v + seed) + 0.008 * math.cos(9 * u - 2 * v)
    return (
        (ring + irregular) * math.cos(u),
        (ring + irregular) * math.sin(u),
        tube * math.sin(v) + 0.012 * math.sin(5 * u + 4 * v),
    )


def create_dough(variant, material, collection):
    segments_u = 144
    segments_v = 44
    vertices = []
    faces = []
    for i in range(segments_u + 1):
        u = i / segments_u * math.tau
        for j in range(segments_v + 1):
            v = j / segments_v * math.tau
            vertices.append(surface_point(u, v, variant['seed']))
    for i in range(segments_u):
        for j in range(segments_v):
            a = i * (segments_v + 1) + j
            b = (i + 1) * (segments_v + 1) + j
            faces.append((a, a + 1, b))
            faces.append((b, a + 1, b + 1))
    obj = mesh_object('Pate_cuite_irreguliere', vertices, faces, material, collection)
    subdivision = obj.modifiers.new('Adoucir_la_pate', 'SUBSURF')
    subdivision.levels = 1
    subdivision.render_levels = 2
    return obj


def create_icing(variant, material, collection):
    segments_u = 144
    segments_v = 36
    vertices = []
    faces = []
    seed = variant['seed']
    for i in range(segments_u + 1):
        u = i / segments_u * math.tau
        outer_drip = max(0, math.sin(3 * u + seed) + 0.35 * math.sin(7 * u)) ** 3 * 0.34
        inner_drip = max(0, math.cos(4 * u - seed) + 0.25 * math.sin(8 * u)) ** 3 * 0.2
        start = -0.12 - outer_drip
        end = math.pi + 0.12 + inner_drip
        for j in range(segments_v + 1):
            v = start + (end - start) * j / segments_v
            point = surface_point(u, v, seed, 0.022 + 0.008 * math.sin(5 * u + 2 * v))
            vertices.append((point[0], point[1], point[2] + 0.012))
    for i in range(segments_u):
        for j in range(segments_v):
            a = i * (segments_v + 1) + j
            b = (i + 1) * (segments_v + 1) + j
            faces.append((a, a + 1, b))
            faces.append((b, a + 1, b + 1))
    obj = mesh_object('Glaçage_independant', vertices, faces, material, collection)
    solidify = obj.modifiers.new('Epaisseur_du_glaçage', 'SOLIDIFY')
    solidify.thickness = 0.025
    subdivision = obj.modifiers.new('Adoucir_le_glaçage', 'SUBSURF')
    subdivision.levels = 1
    subdivision.render_levels = 2
    return obj


def create_source(shape, color, index, collection):
    if shape in {'sprinkles', 'cookie'}:
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, -20 - index))
    elif shape == 'salt':
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.035, radius2=0, depth=0.07, location=(0, 0, -20 - index))
    elif shape == 'fruit':
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.065, location=(0, 0, -20 - index))
    else:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.08, location=(0, 0, -20 - index))
    obj = bpy.context.object
    obj.name = f'Source_{shape}_{index}'
    if shape == 'sprinkles':
        obj.scale = (0.045, 0.045, 0.16)
    elif shape == 'cookie':
        obj.scale = (0.13, 0.055, 0.11)
    move_to_collection(obj, collection)
    obj.data.materials.append(make_material(f'Source_{shape}_{index}_mat', color, roughness=0.5))
    obj.hide_render = True
    obj.hide_set(True)
    return obj


def add_sprinkle_nodes(icing, variant, source_collection):
    added = 0
    for index, color in enumerate(variant['colors']):
        try:
            source = create_source('sprinkles', color, index, source_collection)
            group = bpy.data.node_groups.new(f'GN_vermiculés_{index}', 'GeometryNodeTree')
            group.interface.new_socket(name='Geometry', in_out='INPUT', socket_type='NodeSocketGeometry')
            group.interface.new_socket(name='Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
            input_node = group.nodes.new('NodeGroupInput')
            output_node = group.nodes.new('NodeGroupOutput')
            distribute = group.nodes.new('GeometryNodeDistributePointsOnFaces')
            distribute.distribute_method = 'RANDOM'
            distribute.inputs['Density'].default_value = max(1.0, variant['count'] / 18 / len(variant['colors']))
            instance = group.nodes.new('GeometryNodeInstanceOnPoints')
            info = group.nodes.new('GeometryNodeObjectInfo')
            info.inputs['Object'].default_value = source
            info.inputs['As Instance'].default_value = True
            random_scale = group.nodes.new('FunctionNodeRandomValue')
            random_scale.data_type = 'FLOAT'
            random_scale.inputs['Min'].default_value = 0.65
            random_scale.inputs['Max'].default_value = 1.35
            random_rotation = group.nodes.new('FunctionNodeRandomValue')
            random_rotation.data_type = 'FLOAT_VECTOR'
            random_rotation.inputs['Min'].default_value = (0, 0, 0)
            random_rotation.inputs['Max'].default_value = (math.tau, math.tau, math.tau)
            join = group.nodes.new('GeometryNodeJoinGeometry')
            group.links.new(input_node.outputs['Geometry'], distribute.inputs['Mesh'])
            group.links.new(distribute.outputs['Points'], instance.inputs['Points'])
            group.links.new(info.outputs['Geometry'], instance.inputs['Instance'])
            group.links.new(random_scale.outputs['Value'], instance.inputs['Scale'])
            group.links.new(random_rotation.outputs['Value'], instance.inputs['Rotation'])
            group.links.new(input_node.outputs['Geometry'], join.inputs['Geometry'])
            group.links.new(instance.outputs['Instances'], join.inputs['Geometry'])
            group.links.new(join.outputs['Geometry'], output_node.inputs['Geometry'])
            modifier = icing.modifiers.new(f'GN_vermiculés_{index}', 'NODES')
            modifier.node_group = group
            added += 1
        except Exception as error:
            print(f'Geometry Nodes ignoré pour {variant["slug"]}: {error}')
    return added


def create_individual_toppings(variant, collection):
    random.seed(variant['seed'] + 101)
    shape = variant['topping']
    for index in range(variant['count']):
        u = random.random() * math.tau
        v = math.pi / 2 + (random.random() - 0.5) * 1.35
        point = surface_point(u, v, variant['seed'], 0.052)
        color = variant['colors'][random.randrange(len(variant['colors']))]
        source = create_source(shape, color, index, collection)
        source.hide_render = False
        source.hide_set(False)
        source.location = point
        source.rotation_euler = (random.random() * math.pi, random.random() * math.pi, random.random() * math.pi)
        scale = 0.65 + random.random() * 0.75
        source.scale = tuple(component * scale for component in source.scale)


def create_drizzle(variant, collection):
    if 'drizzle' not in variant:
        return
    curve = bpy.data.curves.new('Filet_de_caramel', 'CURVE')
    curve.dimensions = '3D'
    curve.bevel_depth = 0.018
    curve.bevel_resolution = 3
    spline = curve.splines.new('POLY')
    spline.points.add(95)
    for index, point in enumerate(spline.points):
        u = index / 96 * math.tau
        x, y, z = surface_point(u, math.pi / 2, variant['seed'], 0.075)
        point.co = (x, y, z + 0.025 * math.sin(4 * u + variant['seed']), 1)
    obj = bpy.data.objects.new('Filet_de_caramel', curve)
    collection.objects.link(obj)
    obj.data.materials.append(make_material('Caramel_filet_mat', variant['drizzle'], roughness=0.2, coat=1))


def point_at(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()


def create_studio(collection, flavor):
    scene = bpy.context.scene
    camera_data = bpy.data.cameras.new(f'Camera_{flavor}')
    camera = bpy.data.objects.new(f'Camera_{flavor}', camera_data)
    collection.objects.link(camera)
    camera.location = (4.5, -6.5, 4.2)
    point_at(camera, (0, 0, 0))
    camera_data.lens = 58
    target = bpy.data.objects.new('Camera_Target', None)
    collection.objects.link(target)
    target.location = (0, 0, 0)
    constraint = camera.constraints.new('TRACK_TO')
    constraint.target = target
    constraint.track_axis = 'TRACK_NEGATIVE_Z'
    constraint.up_axis = 'UP_Y'
    scene.camera = camera
    for name, location, energy, size, color in [
        ('Key', (4, -4, 6), 1100, 5, '#FFF9F1'),
        ('Fill', (-4, -1, 3), 650, 4, '#E8D4B8'),
        ('Rim', (0, 5, 4), 850, 3, '#FFFFFF'),
    ]:
        light_data = bpy.data.lights.new(name, 'AREA')
        light_data.energy = energy
        light_data.shape = 'DISK'
        light_data.size = size
        light_data.color = rgba(color)[:3]
        light = bpy.data.objects.new(name, light_data)
        collection.objects.link(light)
        light.location = location
        point_at(light, (0, 0, 0))
    world = bpy.data.worlds.new(f'World_{flavor}')
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs['Color'].default_value = rgba('#29150F')
    world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.35
    scene.world = world
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 96
    scene.render.resolution_x = 3840
    scene.render.resolution_y = 3840
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = 'PNG'
    scene.view_settings.view_transform = 'AgX'
    camera.keyframe_insert(data_path='location', frame=1)
    camera.location = (3.8, -5.8, 3.7)
    camera.keyframe_insert(data_path='location', frame=120)
    camera.location = (4.5, -6.5, 4.2)
    camera.keyframe_insert(data_path='location', frame=240)


def animate_rig(rig):
    rig.rotation_euler = (0.08, 0, 0)
    rig.keyframe_insert(data_path='rotation_euler', frame=1)
    rig.rotation_euler = (0.18, 0.35, math.tau)
    rig.keyframe_insert(data_path='rotation_euler', frame=240)
    rig.location = (0, 0, 0)
    rig.keyframe_insert(data_path='location', frame=1)
    rig.location = (0, 0, 0.12)
    rig.keyframe_insert(data_path='location', frame=120)
    rig.location = (0, 0, 0)
    rig.keyframe_insert(data_path='location', frame=240)


def generate(variant):
    reset_scene()
    OUTPUT.mkdir(parents=True, exist_ok=True)
    model_collection = make_collection(f'{variant["slug"]}_MODELS')
    studio_collection = make_collection(f'{variant["slug"]}_STUDIO')
    source_collection = make_collection(f'{variant["slug"]}_SOURCES')
    dough_material = make_material(f'{variant["slug"]}_pate', variant['dough'], roughness=0.78, noise=True)
    icing_material = make_material(f'{variant["slug"]}_glaçage', variant['icing'], roughness=0.2, coat=1, noise=True)
    dough = create_dough(variant, dough_material, model_collection)
    icing = create_icing(variant, icing_material, model_collection)
    if variant['topping'] == 'sprinkles':
        if add_sprinkle_nodes(icing, variant, source_collection) == 0:
            create_individual_toppings(variant, model_collection)
    else:
        create_individual_toppings(variant, model_collection)
    create_drizzle(variant, model_collection)
    rig = bpy.data.objects.new('Donut_Rig', None)
    model_collection.objects.link(rig)
    dough.parent = rig
    icing.parent = rig
    for obj in model_collection.objects:
        if obj != rig and obj.parent is None:
            obj.parent = rig
    animate_rig(rig)
    create_studio(studio_collection, variant['slug'])
    scene = bpy.context.scene
    scene.frame_start = 1
    scene.frame_end = 240
    scene.frame_set(1)
    blend_path = OUTPUT / f'{variant["slug"]}.blend'
    glb_path = OUTPUT / f'{variant["slug"]}.glb'
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))
    bpy.ops.object.select_all(action='DESELECT')
    for obj in model_collection.objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = dough
    bpy.ops.export_scene.gltf(filepath=str(glb_path), export_format='GLB', use_selection=True, export_apply=True)
    if '--render' in sys.argv:
        scene.render.filepath = str(OUTPUT / f'{variant["slug"]}-4k.png')
        bpy.ops.render.render(write_still=True)
    print(f'Créé: {blend_path} et {glb_path}')


def main():
    for variant in VARIANTS:
        generate(variant)


if __name__ == '__main__':
    main()
