export type Kind = "bike" | "car";

export type Exhaust = {
  slug: string;
  kind: Kind;
  brand: string;
  name: string;
  recordedOn: string;
  tone: string;
  price: string;
  soundLabel: string;
  sound: string | null;
  isDemo: boolean;
  image: string | null;
};

export type Ad = {
  slot: number;
  active: boolean;
  title: string;
  text: string;
  button: string;
  link: string;
  image: string | null;
};

export type Problem = {
  level: "error" | "warning";
  where: string;
  message: string;
};
