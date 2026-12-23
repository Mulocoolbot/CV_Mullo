"""Procedural Blender 4.5 LTS generator for the Modular Keycap Kit (M-U-L-L-O.).

Produces a single lightweight, offline-safe GLB (no external textures, no Draco CDN)
with six distinct named meshes:
  - KeycapBase  : anodized dark slate aluminum switch housing + MX stem collar
  - KeycapCap   : sculpted minimalist PBT-style keycap with concave top dish
  - Legend_M    : geometric bold 'M' relief projected onto the top dish
  - Legend_U    : geometric bold 'U' relief projected onto the top dish
  - Legend_L    : geometric bold 'L' relief projected onto the top dish
  - Legend_ODot : geometric bold 'O.' relief projected onto the top dish
"""

import math
import os
import sys

import bmesh
import bpy
from mathutils import Vector

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", ".."))
OUTPUT_PATH = os.path.join(REPO_ROOT, "public", "models", "mullo-keycap-kit.glb")
MAX_BYTES = 150 * 1024

CAP_TOP_BASE_Z = 0.72
CAP_DISH_RX = 0.68
CAP_DISH_RY = 0.68
CAP_DISH_DEPTH = 0.056


def superellipse_point(angle: float, half_w: float, half_h: float, power: float) -> tuple[float, float]:
    """Return a point on a superellipse (squircle) boundary."""
    c = math.cos(angle)
    s = math.sin(angle)
    exp = 2.0 / power
    x = math.copysign(abs(c) ** exp, c) * half_w
    y = math.copysign(abs(s) ** exp, s) * half_h
    return x, y


def superellipse_ring(
    bm: bmesh.types.BMesh,
    half_w: float,
    half_h: float,
    z: float,
    power: float,
    segments: int,
    z_offset_fn=None,
) -> list[bmesh.types.BMVert]:
    """Create a closed CCW loop of vertices on a superellipse at height z."""
    verts = []
    for i in range(segments):
        angle = (2.0 * math.pi * i) / segments
        x, y = superellipse_point(angle, half_w, half_h, power)
        vz = z_offset_fn(x, y) if z_offset_fn is not None else z
        verts.append(bm.verts.new((x, y, vz)))
    return verts


def bridge_rings(
    bm: bmesh.types.BMesh,
    ring_a: list[bmesh.types.BMVert],
    ring_b: list[bmesh.types.BMVert],
) -> None:
    """Connect two equal-length closed vertex rings with quad faces."""
    count = len(ring_a)
    for i in range(count):
        j = (i + 1) % count
        bm.faces.new((ring_a[i], ring_a[j], ring_b[j], ring_b[i]))


def cap_dish_z(x: float, y: float) -> float:
    """Concave spherical top-dish surface height shared by cap and legend."""
    nx = max(-1.0, min(1.0, x / CAP_DISH_RX))
    ny = max(-1.0, min(1.0, y / CAP_DISH_RY))
    d = max(0.0, 1.0 - (nx * nx + ny * ny) * 0.5)
    return CAP_TOP_BASE_Z - CAP_DISH_DEPTH * (d * d)


def create_principled_material(
    name: str,
    color: tuple[float, float, float, float],
    metallic: float,
    roughness: float,
    specular: float = 0.5,
    coat_weight: float = 0.0,
    coat_roughness: float = 0.25,
) -> bpy.types.Material:
    """Create a Blender 4.5-compatible Principled BSDF material."""
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = mat.node_tree.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Specular IOR Level"].default_value = specular
    bsdf.inputs["Coat Weight"].default_value = coat_weight
    bsdf.inputs["Coat Roughness"].default_value = coat_roughness
    return mat


def finalize_mesh_object(
    name: str,
    bm: bmesh.types.BMesh,
    material: bpy.types.Material,
    smooth_angle_deg: float | None = None,
) -> bpy.types.Object:
    """Convert BMesh into a clean scene object with outward normals."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    if smooth_angle_deg is not None:
        for poly in mesh.polygons:
            poly.use_smooth = True
    else:
        for poly in mesh.polygons:
            poly.use_smooth = False

    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(material)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def build_keycap_base(material: bpy.types.Material) -> bpy.types.Object:
    """Build anodized aluminum switch housing plinth + internal MX stem collar."""
    bm = bmesh.new()
    segments = 48

    # (half_width, half_height, z, power)
    profile = [
        (1.09, 1.09, -0.44, 7.0),
        (1.13, 1.13, -0.41, 7.2),
        (1.10, 1.10, 0.035, 7.0),
        (1.075, 1.075, 0.06, 6.8),
        (0.97, 0.97, 0.06, 6.4),
        (0.95, 0.95, 0.04, 6.2),
        (0.935, 0.935, -0.15, 6.0),
    ]

    rings = [
        superellipse_ring(bm, hw, hh, z, p, segments)
        for (hw, hh, z, p) in profile
    ]
    for idx in range(len(rings) - 1):
        bridge_rings(bm, rings[idx], rings[idx + 1])

    # Cap bottom plinth face and recessed inner pocket floor
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])

    # Subtle MX-style cylindrical stem collar inside the switch pocket
    collar_segs = 24
    collar_outer = 0.24
    collar_inner = 0.16
    collar_z0 = -0.15
    collar_z1 = 0.18
    c_bot_out = []
    c_top_out = []
    c_top_in = []
    c_bot_in = []
    for i in range(collar_segs):
        a = (2.0 * math.pi * i) / collar_segs
        ca, sa = math.cos(a), math.sin(a)
        c_bot_out.append(bm.verts.new((ca * collar_outer, sa * collar_outer, collar_z0)))
        c_top_out.append(bm.verts.new((ca * collar_outer, sa * collar_outer, collar_z1)))
        c_top_in.append(bm.verts.new((ca * collar_inner, sa * collar_inner, collar_z1)))
        c_bot_in.append(bm.verts.new((ca * collar_inner, sa * collar_inner, collar_z0 + 0.06)))
    bridge_rings(bm, c_bot_out, c_top_out)
    bridge_rings(bm, c_top_out, c_top_in)
    bridge_rings(bm, c_top_in, c_bot_in)
    bm.faces.new(list(reversed(c_bot_in)))

    # Internal MX cross stem (visible slightly when keycap travels down)
    for sx, sy in ((0.24, 0.064), (0.064, 0.24)):
        res = bmesh.ops.create_cube(bm, size=1.0)
        for v in res["verts"]:
            v.co.x *= sx
            v.co.y *= sy
            v.co.z = (v.co.z + 0.5) * 0.34 - 0.12

    return finalize_mesh_object("KeycapBase", bm, material, smooth_angle_deg=35.0)


def build_keycap_cap(material: bpy.types.Material) -> bpy.types.Object:
    """Build sculpted minimalist mechanical keycap with concave top dish."""
    bm = bmesh.new()
    segments = 48

    # Inner hollow skirt lip + tapered outer shell + chamfered shoulder
    profile = [
        (0.83, 0.83, 0.06, 5.4),
        (0.83, 0.83, 0.02, 5.4),
        (0.915, 0.915, 0.02, 5.8),
        (0.92, 0.92, 0.045, 5.8),
        (0.77, 0.77, 0.585, 5.0),
        (0.742, 0.742, 0.642, 4.8),
        (0.708, 0.708, 0.692, 4.6),
        (0.675, 0.675, CAP_TOP_BASE_Z, 4.5),
    ]

    rings = [
        superellipse_ring(
            bm,
            hw,
            hh,
            z,
            p,
            segments,
            z_offset_fn=cap_dish_z if idx == len(profile) - 1 else None,
        )
        for idx, (hw, hh, z, p) in enumerate(profile)
    ]

    for idx in range(len(rings) - 1):
        bridge_rings(bm, rings[idx], rings[idx + 1])

    # Cap inner underside ceiling so low angles never show through
    bm.faces.new(list(reversed(rings[0])))

    # Concentric concave top dish rings stitched directly onto the shoulder ring
    dish_scales = (0.82, 0.62, 0.42, 0.22)
    prev_ring = rings[-1]
    for scale in dish_scales:
        hw = 0.675 * scale
        next_ring = superellipse_ring(
            bm,
            hw,
            hw,
            CAP_TOP_BASE_Z,
            4.5,
            segments,
            z_offset_fn=cap_dish_z,
        )
        bridge_rings(bm, prev_ring, next_ring)
        prev_ring = next_ring

    center_vert = bm.verts.new((0.0, 0.0, cap_dish_z(0.0, 0.0)))
    for i in range(segments):
        j = (i + 1) % segments
        bm.faces.new((prev_ring[i], prev_ring[j], center_vert))

    return finalize_mesh_object("KeycapCap", bm, material, smooth_angle_deg=45.0)


def _add_subdivided_quad_strip(
    bm: bmesh.types.BMesh,
    p00: tuple[float, float],
    p10: tuple[float, float],
    p11: tuple[float, float],
    p01: tuple[float, float],
    nx: int,
    ny: int,
    embed: float,
    relief: float,
) -> None:
    """Create a curved, dish-hugging solid strip from a 2D quad."""
    bottom_grid = []
    top_grid = []

    for iy in range(ny + 1):
        v = iy / ny
        b_row = []
        t_row = []
        for ix in range(nx + 1):
            u = ix / nx
            x = (
                (1 - u) * (1 - v) * p00[0]
                + u * (1 - v) * p10[0]
                + u * v * p11[0]
                + (1 - u) * v * p01[0]
            )
            y = (
                (1 - u) * (1 - v) * p00[1]
                + u * (1 - v) * p10[1]
                + u * v * p11[1]
                + (1 - u) * v * p01[1]
            )
            dz = cap_dish_z(x, y)
            b_row.append(bm.verts.new((x, y, dz - embed)))
            t_row.append(bm.verts.new((x, y, dz + relief)))
        bottom_grid.append(b_row)
        top_grid.append(t_row)

    for iy in range(ny):
        for ix in range(nx):
            bm.faces.new(
                (
                    top_grid[iy][ix],
                    top_grid[iy][ix + 1],
                    top_grid[iy + 1][ix + 1],
                    top_grid[iy + 1][ix],
                )
            )
            bm.faces.new(
                (
                    bottom_grid[iy][ix],
                    bottom_grid[iy + 1][ix],
                    bottom_grid[iy + 1][ix + 1],
                    bottom_grid[iy][ix + 1],
                )
            )

    for ix in range(nx):
        bm.faces.new(
            (
                bottom_grid[0][ix],
                bottom_grid[0][ix + 1],
                top_grid[0][ix + 1],
                top_grid[0][ix],
            )
        )
        bm.faces.new(
            (
                bottom_grid[ny][ix + 1],
                bottom_grid[ny][ix],
                top_grid[ny][ix],
                top_grid[ny][ix + 1],
            )
        )
    for iy in range(ny):
        bm.faces.new(
            (
                bottom_grid[iy + 1][0],
                bottom_grid[iy][0],
                top_grid[iy][0],
                top_grid[iy + 1][0],
            )
        )
        bm.faces.new(
            (
                bottom_grid[iy][nx],
                bottom_grid[iy + 1][nx],
                top_grid[iy + 1][nx],
                top_grid[iy][nx],
            )
        )


def _weld_and_clean_legend(bm: bmesh.types.BMesh) -> None:
    """Weld shared seam vertices and remove internal coplanar seam walls."""
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    internal_faces = [
        f
        for f in bm.faces
        if all(len(e.link_faces) > 2 for e in f.edges)
    ]
    if internal_faces:
        bmesh.ops.delete(bm, geom=internal_faces, context="FACES_ONLY")


def _add_arc_strip(
    bm: bmesh.types.BMesh,
    cx: float,
    cy: float,
    rx_in: float,
    ry_in: float,
    rx_out: float,
    ry_out: float,
    angle_start: float,
    angle_end: float,
    segments: int,
    embed: float,
    relief: float,
    closed: bool = False,
    power: float = 2.0,
) -> None:
    """Create a dish-hugging curved arc or closed superellipse ring strip."""
    count = segments if closed else segments + 1
    in_b = []
    in_t = []
    out_b = []
    out_t = []

    for i in range(count):
        t = i / segments
        angle = angle_start + (angle_end - angle_start) * t
        if abs(power - 2.0) < 1e-6:
            ca = math.cos(angle)
            sa = math.sin(angle)
            xi = cx + ca * rx_in
            yi = cy + sa * ry_in
            xo = cx + ca * rx_out
            yo = cy + sa * ry_out
        else:
            ox, oy = superellipse_point(angle, rx_out, ry_out, power)
            ix, iy = superellipse_point(angle, rx_in, ry_in, power)
            xo, yo = cx + ox, cy + oy
            xi, yi = cx + ix, cy + iy

        dzi = cap_dish_z(xi, yi)
        dzo = cap_dish_z(xo, yo)
        in_b.append(bm.verts.new((xi, yi, dzi - embed)))
        in_t.append(bm.verts.new((xi, yi, dzi + relief)))
        out_b.append(bm.verts.new((xo, yo, dzo - embed)))
        out_t.append(bm.verts.new((xo, yo, dzo + relief)))

    edge_count = segments
    for i in range(edge_count):
        j = (i + 1) % count
        bm.faces.new((in_t[i], out_t[i], out_t[j], in_t[j]))
        bm.faces.new((in_b[i], in_b[j], out_b[j], out_b[i]))
        bm.faces.new((out_b[i], out_b[j], out_t[j], out_t[i]))
        bm.faces.new((in_b[j], in_b[i], in_t[i], in_t[j]))

    if not closed:
        bm.faces.new((in_b[0], out_b[0], out_t[0], in_t[0]))
        bm.faces.new((out_b[-1], in_b[-1], in_t[-1], out_t[-1]))


def _add_disc_relief(
    bm: bmesh.types.BMesh,
    cx: float,
    cy: float,
    radius: float,
    segments: int,
    embed: float,
    relief: float,
) -> None:
    """Create a dish-hugging circular dot solid."""
    ring_b = []
    ring_t = []
    for i in range(segments):
        angle = (2.0 * math.pi * i) / segments
        x = cx + math.cos(angle) * radius
        y = cy + math.sin(angle) * radius
        dz = cap_dish_z(x, y)
        ring_b.append(bm.verts.new((x, y, dz - embed)))
        ring_t.append(bm.verts.new((x, y, dz + relief)))

    cdz = cap_dish_z(cx, cy)
    center_b = bm.verts.new((cx, cy, cdz - embed))
    center_t = bm.verts.new((cx, cy, cdz + relief))

    for i in range(segments):
        j = (i + 1) % segments
        bm.faces.new((center_t, ring_t[i], ring_t[j]))
        bm.faces.new((center_b, ring_b[j], ring_b[i]))
        bm.faces.new((ring_b[i], ring_b[j], ring_t[j], ring_t[i]))


def build_legend_m(material: bpy.types.Material) -> bpy.types.Object:
    """Build crisp geometric industrial 'M' hugging the concave top dish."""
    bm = bmesh.new()

    half_w = 0.30
    half_h = 0.27
    stem = 0.105
    inner_x = half_w - stem
    diag_top_y = half_h
    diag_bot_at_stem = 0.085
    center_top_y = -0.025
    center_bot_y = -0.21

    embed = 0.018
    relief = 0.018

    _add_subdivided_quad_strip(
        bm,
        (-half_w, -half_h),
        (-inner_x, -half_h),
        (-inner_x, half_h),
        (-half_w, half_h),
        nx=2,
        ny=4,
        embed=embed,
        relief=relief,
    )
    _add_subdivided_quad_strip(
        bm,
        (inner_x, -half_h),
        (half_w, -half_h),
        (half_w, half_h),
        (inner_x, half_h),
        nx=2,
        ny=4,
        embed=embed,
        relief=relief,
    )
    _add_subdivided_quad_strip(
        bm,
        (-inner_x, diag_bot_at_stem),
        (0.0, center_bot_y),
        (0.0, center_top_y),
        (-inner_x, diag_top_y),
        nx=3,
        ny=2,
        embed=embed,
        relief=relief,
    )
    _add_subdivided_quad_strip(
        bm,
        (0.0, center_bot_y),
        (inner_x, diag_bot_at_stem),
        (inner_x, diag_top_y),
        (0.0, center_top_y),
        nx=3,
        ny=2,
        embed=embed,
        relief=relief,
    )

    _weld_and_clean_legend(bm)
    return finalize_mesh_object("Legend_M", bm, material, smooth_angle_deg=None)


def build_legend_u(material: bpy.types.Material) -> bpy.types.Object:
    """Build crisp geometric industrial 'U' hugging the concave top dish."""
    bm = bmesh.new()

    half_w = 0.25
    half_h = 0.27
    stem = 0.105
    inner_x = half_w - stem
    arc_y = -0.04
    embed = 0.018
    relief = 0.018

    _add_subdivided_quad_strip(
        bm,
        (-half_w, arc_y),
        (-inner_x, arc_y),
        (-inner_x, half_h),
        (-half_w, half_h),
        nx=2,
        ny=3,
        embed=embed,
        relief=relief,
    )
    _add_subdivided_quad_strip(
        bm,
        (inner_x, arc_y),
        (half_w, arc_y),
        (half_w, half_h),
        (inner_x, half_h),
        nx=2,
        ny=3,
        embed=embed,
        relief=relief,
    )
    _add_arc_strip(
        bm,
        cx=0.0,
        cy=arc_y,
        rx_in=inner_x,
        ry_in=0.125,
        rx_out=half_w,
        ry_out=0.23,
        angle_start=math.pi,
        angle_end=2.0 * math.pi,
        segments=16,
        embed=embed,
        relief=relief,
        closed=False,
        power=2.0,
    )

    _weld_and_clean_legend(bm)
    return finalize_mesh_object("Legend_U", bm, material, smooth_angle_deg=None)


def build_legend_l(material: bpy.types.Material) -> bpy.types.Object:
    """Build crisp geometric industrial 'L' hugging the concave top dish."""
    bm = bmesh.new()

    x_left = -0.21
    x_right = 0.23
    half_h = 0.27
    stem = 0.105
    embed = 0.018
    relief = 0.018

    _add_subdivided_quad_strip(
        bm,
        (x_left, -half_h),
        (x_left + stem, -half_h),
        (x_left + stem, half_h),
        (x_left, half_h),
        nx=2,
        ny=4,
        embed=embed,
        relief=relief,
    )
    _add_subdivided_quad_strip(
        bm,
        (x_left + stem, -half_h),
        (x_right, -half_h),
        (x_right, -half_h + stem),
        (x_left + stem, -half_h + stem),
        nx=3,
        ny=2,
        embed=embed,
        relief=relief,
    )

    _weld_and_clean_legend(bm)
    return finalize_mesh_object("Legend_L", bm, material, smooth_angle_deg=None)


def build_legend_odot(material: bpy.types.Material) -> bpy.types.Object:
    """Build crisp geometric industrial 'O.' optically centered on the dish."""
    bm = bmesh.new()

    embed = 0.018
    relief = 0.018

    _add_arc_strip(
        bm,
        cx=-0.085,
        cy=0.0,
        rx_in=0.132,
        ry_in=0.165,
        rx_out=0.235,
        ry_out=0.27,
        angle_start=0.0,
        angle_end=2.0 * math.pi,
        segments=24,
        embed=embed,
        relief=relief,
        closed=True,
        power=2.6,
    )
    _add_disc_relief(
        bm,
        cx=0.265,
        cy=-0.205,
        radius=0.062,
        segments=12,
        embed=embed,
        relief=relief,
    )

    _weld_and_clean_legend(bm)
    return finalize_mesh_object("Legend_ODot", bm, material, smooth_angle_deg=None)


def count_triangles(obj: bpy.types.Object) -> int:
    """Count triangulated faces of a mesh object."""
    return sum(max(0, len(poly.vertices) - 2) for poly in obj.data.polygons)


def main() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)

    mat_base = create_principled_material(
        "Mat_KeycapBase",
        color=(0.08, 0.09, 0.10, 1.0),
        metallic=0.78,
        roughness=0.32,
        specular=0.55,
    )
    mat_cap = create_principled_material(
        "Mat_KeycapCap",
        color=(0.86, 0.85, 0.80, 1.0),
        metallic=0.03,
        roughness=0.54,
        specular=0.45,
        coat_weight=0.06,
        coat_roughness=0.42,
    )
    mat_legend = create_principled_material(
        "Mat_KeycapLegend",
        color=(0.06, 0.07, 0.065, 1.0),
        metallic=0.02,
        roughness=0.44,
        specular=0.4,
    )

    objs = [
        build_keycap_base(mat_base),
        build_keycap_cap(mat_cap),
        build_legend_m(mat_legend),
        build_legend_u(mat_legend),
        build_legend_l(mat_legend),
        build_legend_odot(mat_legend),
    ]

    bpy.ops.object.select_all(action="DESELECT")
    for obj in objs:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    total_tris = 0
    for obj in objs:
        tris = count_triangles(obj)
        total_tris += tris
        print(f"[build-hero-keycap] {obj.name}: {tris} tris, {len(obj.data.vertices)} verts")
    print(f"[build-hero-keycap] Total triangles: {total_tris}")

    os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=OUTPUT_PATH,
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_normals=True,
        export_texcoords=False,
        export_tangents=False,
        export_materials="EXPORT",
        export_draco_mesh_compression_enable=False,
    )

    size_bytes = os.path.getsize(OUTPUT_PATH)
    size_kb = size_bytes / 1024.0
    print(f"[build-hero-keycap] Exported: {OUTPUT_PATH} ({size_bytes} bytes / {size_kb:.2f} KB)")
    if size_bytes >= MAX_BYTES:
        print(f"[build-hero-keycap] ERROR: File exceeds {MAX_BYTES} bytes!", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
