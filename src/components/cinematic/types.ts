export type LandmarkKind = "spires" | "pyramid" | "capitol" | "steeple" | "arch" | "towers";

export type BridgeKind = "truss" | "arch" | "cable";

export interface ArrivalTheme {
  id: string;
  sky: {
    top: string;
    mid: string;
    low: string;
    horizon: string;
  };
  moon: {
    top: string;
    right: string;
    size: string;
    halo: string;
  };
  haze: string;
  river: {
    base: string;
    sheen: string;
    moon: string;
    bank: string;
  };
  skyline: {
    base: string;
    side: string;
    window: string;
    accent: string;
    density: number;
    landmark: LandmarkKind;
  };
  bridge: BridgeKind;
  billboard: {
    paper: string;
    ink: string;
    red: string;
    gold: string;
    spill: string;
    wood: string;
  };
}

export interface CityParts {
  city: string;
  state: string;
}
