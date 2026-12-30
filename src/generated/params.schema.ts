// Généré par scripts/sync-engine-schema.cjs depuis apex-engine/config/params.schema.json. NE PAS ÉDITER.
// Contrat C1, version 33.

export const SCHEMA_CONTRACT_VERSION = 33;

/** Boîte englobante alignée sur les axes. */
export interface AABB {
  max_corner?: number[];
  min_corner?: number[];
}

/** SliceParams(min_layer_height: 'float' = 0.1, max_layer_height: 'float' = 0.25, layer_height: 'float | None' = None, first_layer_height: 'float | None' = None, nozzle_reach: 'float' = 2.0, nozzle_angle_deg: 'float' = 10.0, enforce_nozzle_limits: 'bool' = True, mode: 'str' = 'auto', check_head: 'bool' = True, head_model: 'str | None' = None, head_contact_clearance: 'float' = 3.0, head_safety_margin: 'float' = 0.0, intermediate_layers: 'bool' = True, grid_cell: 'float' = 0.25, toolpath: 'tp.Toolpat */
export interface AeolisSliceParams {
  bed_temp?: number;
  center_xy?: [number, number] | null;
  check_head?: boolean;
  enforce_nozzle_limits?: boolean;
  filament_diameter?: number;
  first_layer_height?: number | null;
  first_layer_speed?: number;
  flow?: number;
  grid_cell?: number;
  head_contact_clearance?: number;
  head_model?: string | null;
  head_safety_margin?: number;
  intermediate_layers?: boolean;
  layer_height?: number | null;
  max_layer_height?: number;
  min_layer_height?: number;
  mode?: string;
  nozzle_angle_deg?: number;
  nozzle_reach?: number;
  nozzle_temp?: number;
  place_on_bed?: boolean;
  print_speed?: number;
  retract_length?: number;
  retract_speed?: number;
  toolpath?: ToolpathParams;
  travel_speed?: number;
  z_hop?: number;
}

/** CollisionOrderParams(pose_spacing: 'float' = 3.0, material_spacing: 'float' = 1.5, head_sample_spacing: 'float' = 6.0, margin: 'float' = 1.0, nozzle_contact_clearance: 'float' = 3.0, neighbours: 'int' = 4, support_depth: 'Optional[float]' = 0.3, support_radius: 'float' = 0.6) */
export interface CollisionOrderParams {
  head_sample_spacing?: number;
  margin?: number;
  material_spacing?: number;
  neighbours?: number;
  nozzle_contact_clearance?: number;
  pose_spacing?: number;
  support_depth?: number | null;
  support_radius?: number;
}

/** CollisionSimParams(path_sampling_step: 'float', safety_margin: 'float', printed_part_margin: 'Optional[float]' = None, max_adjustment_iterations: 'int' = 3, grid_cell_size_multiplier: 'float' = 4.0, toolhead_sample_spacing: 'float' = 5.0, nozzle_contact_clearance: 'float' = 3.0, fast_kdtree: 'bool' = False, fast_densify_step: 'float' = 0.25) */
export interface CollisionSimParams {
  fast_densify_step?: number;
  fast_kdtree?: boolean;
  grid_cell_size_multiplier?: number;
  max_adjustment_iterations?: number;
  nozzle_contact_clearance?: number;
  path_sampling_step?: number;
  printed_part_margin?: number | null;
  safety_margin?: number;
  toolhead_sample_spacing?: number;
}

/** Carte de couleur peinte par l'utilisateur sur le mesh source. */
export interface ColorMap {
  merge_tolerance?: number;
  per_face_color?: Record<string, unknown>;
}

/** ConformParams(depth: 'float' = 10.0, tilt_min_deg: 'float' = 2.0, tilt_max_deg: 'float' = 45.0, min_width: 'float' = 5.0, ratio: 'float' = 0.5, surface_reach: 'float' = 0.75, sample_spacing: 'float' = 0.4, ceiling_tilt_deg: 'float' = 135.0, flat_min_width: 'float' = 1.0, flush_tolerance: 'float' = 0.25, max_fill_error: 'float' = 0.3) */
export interface ConformParams {
  ceiling_tilt_deg?: number;
  depth?: number;
  flat_min_width?: number;
  flush_tolerance?: number;
  max_fill_error?: number;
  min_width?: number;
  ratio?: number;
  sample_spacing?: number;
  surface_reach?: number;
  tilt_max_deg?: number;
  tilt_min_deg?: number;
}

/** FieldSolverParams(resolution: 'float' = 1.5, max_solver_iterations: 'int' = 2000, convergence_tolerance: 'float' = 1e-08, direct_solve_node_threshold: 'int' = 30000, use_ilu_preconditioner: 'bool' = False, platform_anchor_weight: 'float' = 1000000.0, up_vector: 'Optional[np.ndarray]' = None, heat_method_time_factor: 'float' = 100.0, radial_tilt_origin: 'Optional[np.ndarray]' = None, heat_project_reachable: 'bool' = True, planar: 'Optional[PlanarParams]' = None) */
export interface FieldSolverParams {
  convergence_tolerance?: number;
  direct_solve_node_threshold?: number;
  heat_method_time_factor?: number;
  heat_project_reachable?: boolean;
  max_solver_iterations?: number;
  planar?: PlanarParams | null;
  platform_anchor_weight?: number;
  radial_tilt_origin?: number[] | null;
  resolution?: number;
  up_vector?: number[] | null;
  use_ilu_preconditioner?: boolean;
}

/** GcodeParams(nozzle_temp: 'float' = 195.0, filament_diameter: 'float' = 1.75, layer_height: 'float' = 0.2, skin_thickness: 'float' = 0.2, line_width: 'float' = 0.4, flow: 'float' = 1.0, print_speed: 'float' = 25.0, travel_speed: 'float' = 80.0, rotation_feed: 'float' = 3000.0, max_feed: 'float' = 12000.0, retract_length: 'float' = 0.8, retract_speed: 'float' = 35.0, retract_min_travel: 'float' = 2.0, travel_clearance: 'float' = 1.0, travel_clearance_max_factor: 'float' = 4.0, pivot_to_tip: 'float */
export interface GcodeParams {
  b_sign?: number;
  decimals?: number;
  filament_diameter?: number;
  flow?: number;
  fw_axis_speeds?: unknown[] | null;
  layer_height?: number;
  line_width?: number;
  max_feed?: number;
  max_tip_deviation?: number | null;
  max_y_turns?: number | null;
  nozzle_temp?: number;
  pivot_to_tip?: number;
  platform_margin?: number;
  print_speed?: number;
  retract_length?: number;
  retract_min_travel?: number;
  retract_speed?: number;
  rotation_feed?: number;
  singularity_radius?: number;
  skin_thickness?: number;
  strict?: boolean;
  tilt_sign?: number;
  tip_at_bead_top?: boolean;
  travel_clearance?: number;
  travel_clearance_max_factor?: number;
  travel_speed?: number;
  z_reference?: string;
}

/** Cout d'un trou temporaire (contrat UI : SchedulingParams.hole_cost_model). */
export interface HoleCostModel {
  adhesion_risk_weight?: number;
  reheat_penalty?: number;
}

/** LayerParams(layer_height_base: 'float' = 0.2, weld_tolerance_factor: 'float' = 1e-06, split_disjoint_clusters: 'Optional[float]' = None, isovalue_order: 'bool' = True, align_levels: 'bool' = True, split_folded: 'bool' = True) */
export interface LayerParams {
  align_levels?: boolean;
  isovalue_order?: boolean;
  layer_height_base?: number;
  split_disjoint_clusters?: number | null;
  split_folded?: boolean;
  weld_tolerance_factor?: number;
}

/** Cinématique de la machine, décrite comme une liste ORDONNÉE et PARAMÉTRABLE d'axes de rotation — PAS un modèle figé sur une seule machine. La machine actuelle (plateau C + tête B∈[0°,180°]) n'est qu'UN cas d'usage à valider parmi d'autres cinématiques futures (un seul DOF, deux DOF différemment agencés, plus de deux DOF) ; voir CLAUDE.md limite de conception #18. - liste vide : orientation libre (5 axes), aucune contrainte de rotation. - 1 élément, plage `(0,360)` : machine 4 axes classique à 1  */
export interface MachineProfile {
  build_volume?: AABB | null;
  kinematics?: string;
  max_angular_acceleration?: number;
  max_angular_velocity?: number;
  nozzle_diameter?: number;
  nozzle_model?: unknown;
  pivot_to_tip?: number | null;
  platform_origin?: number[];
  platform_radius?: number | null;
  platform_size?: unknown[] | null;
  platform_thickness?: number | null;
  position_coupled_axes?: number[];
  radial_direction?: number[] | null;
  rotation_axes?: RotationAxisSpec[];
  toolhead_envelope?: Record<string, unknown> | null;
  toolhead_id?: string;
  z_clearance_min?: number;
}

/** OverhangParams(overhang_angle_threshold_deg: 'float' = 45.0, bridge_detection_ray_density: 'int' = 4, bridge_support_ratio_threshold: 'float' = 0.7, bridge_max_gap_distance: 'float' = 2.0, bridge_horizontal_angle_tolerance_deg: 'float' = 10.0, up_vector: 'np.ndarray' = None) */
export interface OverhangParams {
  bridge_detection_ray_density?: number;
  bridge_horizontal_angle_tolerance_deg?: number;
  bridge_max_gap_distance?: number;
  bridge_support_ratio_threshold?: number;
  overhang_angle_threshold_deg?: number;
  up_vector?: number[];
}

/** Un champ par etape. Chaque valeur par defaut est celle DEJA ACTEE dans le `Params` de l'etape correspondante - ce fichier ne reinvente aucun defaut, il les expose juste au niveau orchestrateur/CLI. */
export interface PipelineParams {
  adjustment?: Step10Params;
  allow_multi_mesh?: boolean;
  collision?: CollisionSimParams;
  collision_order?: CollisionOrderParams | null;
  color_map?: ColorMap | null;
  coupled_reorientation_rounds?: number;
  coupled_reorientation_tiers?: unknown[] | null;
  field_solver?: FieldSolverParams;
  height_clamp?: boolean;
  junction_refinement_angle_deg?: number;
  junction_refinement_margin?: number;
  junction_refinement_resolution?: number | null;
  layers?: LayerParams;
  machine_profile?: MachineProfile;
  machine_toolpath?: Step8Params;
  mesher?: string;
  near_platform_margin?: number;
  near_platform_resolution?: number | null;
  overhang?: OverhangParams;
  place_on_platform?: boolean;
  planar_sections?: PlanarSectionParams | null;
  reachable_tilt_from_machine?: boolean;
  relief?: ReliefParams | null;
  resolution?: number;
  runtime?: RuntimeOptions;
  scheduling?: Step7Params;
  segmentation?: SegmentationParams;
  skin?: SkinParams | null;
  skin_projection?: SkinProjectionParams | null;
  support_check?: SupportCheckParams | null;
  tetranet_feature_angle_deg?: number;
  tetranet_max_cell_ratio?: number;
  tetranet_refuse_ratio?: number;
  toolpath2d?: Step6Params;
  travel_routing?: TravelRoutingParams | null;
}

/** PlanarParams(overhang_deg: 'float' = 60.0, ceiling_deg: 'float' = 80.0, lip: 'float' = 1.5, slope_reach: 'float' = 2.0, bridge_span: 'float' = 25.0, min_patch_area: 'float' = 4.0, core: 'float' = 2.0, ramp: 'float' = 8.0, flat_height: 'float' = 0.6, smooth_iterations: 'int' = 20, lean_deg: 'float' = 30.0, bend_section: 'float' = 40.0, hang_drop: 'float' = 10.0, float_depth: 'float' = 0.2, through_matter: 'bool' = True, conform: 'Optional[ConformParams]' = <factory>) */
export interface PlanarParams {
  bend_section?: number;
  bridge_span?: number;
  ceiling_deg?: number;
  conform?: ConformParams | null;
  core?: number;
  flat_height?: number;
  float_depth?: number;
  hang_drop?: number;
  lean_deg?: number;
  lip?: number;
  min_patch_area?: number;
  overhang_deg?: number;
  ramp?: number;
  slope_reach?: number;
  smooth_iterations?: number;
  through_matter?: boolean;
}

/** PlanarSectionParams(angle_tol_deg: 'float' = 0.5, flat_tol: 'float' = 0.05, match_tol: 'float' = 0.5, loose_match_tol: 'float' = 1.0, ambiguity_ratio: 'float' = 2.5, close_tol: 'float' = 0.001, sample_step: 'float' = 0.05, simplify_tol: 'float' = 0.01, neighbourhood: 'float' = 2.0, surface_levels: 'Optional[SurfaceLevelParams]' = <factory>, whole_sections: 'bool' = True) */
export interface PlanarSectionParams {
  ambiguity_ratio?: number;
  angle_tol_deg?: number;
  close_tol?: number;
  flat_tol?: number;
  loose_match_tol?: number;
  match_tol?: number;
  neighbourhood?: number;
  sample_step?: number;
  simplify_tol?: number;
  surface_levels?: SurfaceLevelParams | null;
  whole_sections?: boolean;
}

/** Cout d'une purge classique (contrat UI : SchedulingParams.purge_cost_model). */
export interface PurgeCostModel {
  time_per_purge?: number;
  volume_per_purge?: number;
}

/** Relief facon Aeolis (limite #103). `PipelineParams.relief = None` : couches = isosurfaces de la chaleur. */
export interface ReliefParams {
  angle_deg?: number;
  cell?: number;
  min_thickness?: number;
  reach?: number | null;
  vertical_tilt_deg?: number;
}

/** Un DOF de rotation : axe + plage angulaire, exprimé dans le repère du DOF parent (le repère déjà tourné par tous les axes précédents de la liste — même convention que l'ordre d'application matricielle). `angle_range_deg` peut être `(0, 360)` pour un tour complet, une plage restreinte (ex: `(0, 180)` pour la tête de la machine actuelle), ou `(v, v)` pour un DOF figé à une seule valeur — dégénérescence utile qui permet de décrire un axe verrouillé sans le retirer de la liste. */
export interface RotationAxisSpec {
  angle_range_deg?: [number, number];
  axis?: number[];
}

/** Ce qui change la facon de calculer, jamais le contrat de sortie. */
export interface RuntimeOptions {
  gcode_workers?: number | null;
  gpu?: boolean;
  grid_mode?: string;
  native?: boolean;
  speculative_tetgen?: boolean;
  step6_threads?: number | null;
  tetgen_log?: string | null;
  tetgen_worker?: boolean;
}

/** SegmentationParams(direction_candidate_count: 'int' = 26, max_angle_from_direction_deg: 'float' = 45.0, max_region_merge_angle_deg: 'Optional[float]' = None, platform_z: 'Optional[float]' = None, platform_contact_tolerance: 'float' = 0.5, rotation_axes: 'Optional[list[RotationAxisSpec]]' = None, up_vector: 'np.ndarray' = None) */
export interface SegmentationParams {
  direction_candidate_count?: number;
  max_angle_from_direction_deg?: number;
  max_region_merge_angle_deg?: number | null;
  platform_contact_tolerance?: number;
  platform_z?: number | null;
  rotation_axes?: RotationAxisSpec[] | null;
  up_vector?: number[];
}

/** SkinParams(thickness: 'float' = 0.2, pattern: 'str' = 'auto', head_tolerance_deg: 'float' = 45.0, trim_radius: 'float' = 2.0, max_iter: 'int' = 8, loop_sampling: 'float' = 2.0, exclusion_rounds: 'int' = 3, final_trims: 'int' = 2, plate_radius: 'Optional[float]' = None, face_sample: 'Optional[int]' = None, head_sample_spacing: 'float' = 2.0, workers: 'Optional[int]' = None, stair_min_deg: 'Optional[float]' = 2.0, stair_max_deg: 'Optional[float]' = 80.0, proxy_loop: 'bool' = True, latest_band: 'bo */
export interface SkinParams {
  body_margin?: boolean;
  conform_clearance?: number;
  contact_deg?: number | null;
  exclusion_rounds?: number;
  face_sample?: number | null;
  final_trims?: number;
  head_sample_spacing?: number;
  head_tolerance_deg?: number;
  island_area?: number;
  latest_band?: boolean;
  loop_sampling?: number;
  max_iter?: number;
  min_coverage?: number;
  pattern?: string;
  plate_radius?: number | null;
  proxy_loop?: boolean;
  retry_below?: number;
  retry_contact_deg?: number | null;
  stair_max_deg?: number | null;
  stair_min_deg?: number | null;
  thickness?: number;
  trim_radius?: number;
  whole_share?: number | null;
  workers?: number | null;
}

/** SkinProjectionParams(chord_tolerance: 'float' = 0.02, max_rounds: 'int' = 3, max_shift: 'float' = 1.5, crease_angle_deg: 'float' = 8.0, crease_tolerance: 'float' = 0.0001, batch: 'int' = 200000, in_layer: 'bool' = True) */
export interface SkinProjectionParams {
  batch?: number;
  chord_tolerance?: number;
  crease_angle_deg?: number;
  crease_tolerance?: number;
  in_layer?: boolean;
  max_rounds?: number;
  max_shift?: number;
}

/** Step10Params(max_adjustment_iterations: 'int' = 3, reorientation_samples_per_axis: 'int' = 12, max_direction_deviation_deg: 'float' = 45.0, excluded_range_half_width_deg: 'float' = 15.0, rate_limit_neighbor_margin: 'int' = 1, orientation_support_min_residual_deg: 'Optional[float]' = None) */
export interface Step10Params {
  excluded_range_half_width_deg?: number;
  max_adjustment_iterations?: number;
  max_direction_deviation_deg?: number;
  orientation_support_min_residual_deg?: number | null;
  rate_limit_neighbor_margin?: number;
  reorientation_samples_per_axis?: number;
}

/** Step6Params(native_fill: 'bool' = True, native_layer: 'bool' = True, nozzle_width: 'float' = 0.4, wall_count: 'int' = 2, infill_density: 'float' = 0.2, infill_pattern: 'InfillPattern' = <InfillPattern.CROSSED_ZIGZAG: 'crossed_zigzag'>, bridge_contour_ratio_threshold: 'float' = 0.05, bridge_anchor_extra_walls: 'int' = 2, degenerate_area_ratio: 'float' = 1e-06, out_of_plane_interpolation_power: 'float | None' = None, split_rings_into_runs: 'bool' = False, split_open_polylines: 'bool' = False, cont */
export interface Step6Params {
  bridge_anchor_extra_walls?: number;
  bridge_contour_ratio_threshold?: number;
  continuous_rings?: boolean;
  degenerate_area_ratio?: number;
  infill_density?: number;
  infill_pattern?: "lines" | "grid" | "crossed_zigzag" | "oscillating_spiral";
  min_fill_length?: number;
  native_fill?: boolean;
  native_layer?: boolean;
  nozzle_width?: number;
  on_layer?: boolean;
  out_of_plane_interpolation_power?: number | null;
  outer_wall_inset?: number;
  run_split_min_amplitude?: number;
  run_split_min_slope_deg?: number;
  solid_bottom_layers?: number;
  solid_line_resample?: number;
  solid_top_layers?: number;
  spiral_alternation_threshold?: number | null;
  spiral_axis_origin?: [number, number, number] | null;
  spiral_peak_spacing?: number | null;
  spiral_randomization_threshold?: number;
  spiral_seed?: number;
  split_open_polylines?: boolean;
  split_rings_into_runs?: boolean;
  wall_count?: number;
}

/** Step7Params(surface_color_distance: 'float' = 0.5, hole_cost_model: 'HoleCostModel' = <factory>, purge_cost_model: 'PurgeCostModel' = <factory>, max_open_holes: 'int' = 4, escape_direction_count: 'int' = 16, rotation_axes: 'Optional[list[RotationAxisSpec]]' = None, deadline_ray_samples: 'int' = 24) */
export interface Step7Params {
  deadline_ray_samples?: number;
  escape_direction_count?: number;
  hole_cost_model?: HoleCostModel;
  max_open_holes?: number;
  purge_cost_model?: PurgeCostModel;
  rotation_axes?: RotationAxisSpec[] | null;
  surface_color_distance?: number;
}

/** Step8Params(native_grid_fallback: 'bool' = True, ik_samples_per_axis: 'int' = 10, ik_refine_iterations: 'int' = 8, ik_refine_step_multiplier: 'float' = 0.5, singularity_radius_epsilon: 'float' = 0.001, travel_feedrate: 'float' = 0.0, default_feedrate: 'float' = 1000.0, max_unreachable_angular_error_deg: 'float' = 5.0, clamp_angle_rates: 'bool' = False, free_axis_median_window: 'int' = 9, per_point_normal: 'bool' = True, per_point_normal_nodal: 'bool' = False) */
export interface Step8Params {
  clamp_angle_rates?: boolean;
  default_feedrate?: number;
  free_axis_median_window?: number;
  ik_refine_iterations?: number;
  ik_refine_step_multiplier?: number;
  ik_samples_per_axis?: number;
  max_unreachable_angular_error_deg?: number;
  native_grid_fallback?: boolean;
  per_point_normal?: boolean;
  per_point_normal_nodal?: boolean;
  singularity_radius_epsilon?: number;
  travel_feedrate?: number;
}

/** Les rayons/hauteurs de recherche sont exprimes en MULTIPLES de grandeurs physiques reelles (diametre de buse, hauteur de couche), jamais en constantes absolues : une constante universelle serait soit aberrante sur un modele de 5 mm, soit aveugle sur un modele de 500 mm. Meme discipline que `bridge_max_gap_distance` (step2), calibre relativement a `layer_height_base`. */
export interface SupportCheckParams {
  direction_candidate_count?: number;
  grid_cell_size_multiplier?: number;
  horizontal_search_radius_factor?: number;
  locate_supporting_point?: boolean;
  path_sampling_step?: number;
  platform_contact_tolerance_factor?: number;
  previous_layers_only?: boolean;
  tool_axis_check?: boolean;
  vertical_search_height_factor?: number;
}

/** SurfaceLevelParams(subdivide: 'float' = 1.0, match_tol: 'float' = 0.5, loose_match_tol: 'float' = 1.0, ambiguity_ratio: 'float' = 2.5, far_match_tol: 'float' = 3.0, far_ratio: 'float' = 5.0, tangent_gradient: 'float' = 0.17, rival_tangent_fraction: 'float' = 0.3, sample_step: 'float' = 0.05, simplify_tol: 'float' = 0.01, max_segment: 'float' = 0.3, curved_tol: 'float' = 0.05, close_tol: 'float' = 0.001, neighbours: 'int' = 8, complete: 'bool' = True, cover_tol: 'float' = 0.4, uncovered_fraction: */
export interface SurfaceLevelParams {
  added_flatness?: number;
  added_max_width?: number;
  added_min_width?: number;
  added_tangent_fraction?: number;
  ambiguity_ratio?: number;
  close_tol?: number;
  complete?: boolean;
  cover_tol?: number;
  curved_tol?: number;
  far_match_tol?: number;
  far_ratio?: number;
  fragment_fraction?: number;
  loose_match_tol?: number;
  match_tol?: number;
  max_segment?: number;
  min_added_length?: number;
  neighbours?: number;
  rival_tangent_fraction?: number;
  sample_step?: number;
  simplify_tol?: number;
  subdivide?: number;
  tangent_gradient?: number;
  uncovered_fraction?: number;
}

/** ToolpathParams(line_width: 'float' = 0.4, wall_count: 'int' = 2, infill_density: 'float' = 0.2, solid_bottom_mm: 'float' = 0.6, solid_top_mm: 'float' = 0.8, max_segment: 'float' = 0.5) */
export interface ToolpathParams {
  infill_density?: number;
  line_width?: number;
  max_segment?: number;
  solid_bottom_mm?: number;
  solid_top_mm?: number;
  wall_count?: number;
}

/** TravelRoutingParams(length_threshold: 'float' = 5.0, lift_height: 'float' = 3.0, max_lift_multiplier: 'float' = 4.0, traverse_samples: 'int' = 1, routing_toolhead_sample_spacing: 'float' = 15.0, routing_grid_cell_size_multiplier: 'float' = 40.0) */
export interface TravelRoutingParams {
  length_threshold?: number;
  lift_height?: number;
  max_lift_multiplier?: number;
  routing_grid_cell_size_multiplier?: number;
  routing_toolhead_sample_spacing?: number;
  traverse_samples?: number;
}

