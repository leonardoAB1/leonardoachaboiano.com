export const projectGroups = [
  "robotics",
  "electronics",
  "mechanics",
  "software",
] as const;

export type ProjectGroup = (typeof projectGroups)[number];

export const projectSettings = [
  "hackathon",
  "professional",
  "student",
] as const;

export type ProjectSetting = (typeof projectSettings)[number];

export interface ProjectLink {
  labelKey: "code" | "post" | "brochure" | "company" | "paper" | "dataset";
  href: string;
}

// Locale-agnostic project data. Text lives in messages under Projects.<id>.
export interface Project {
  id: string;
  groups: ProjectGroup[];
  tags: string[];
  image?: string;
  // The object stands on pure white, which is blended into the theme tile.
  isCutout?: boolean;
}

export interface ProjectImage {
  src: string;
  width: number;
  height: number;
  // Drawings and plots are shown uncropped when they fill a row alone.
  isWhole?: true;
}

export interface MainProject extends Project {
  slug: string;
  setting: ProjectSetting;
  // One-line caption on small cards. The full context is in messages.
  place: string;
  years?: string;
  isOngoing?: true;
  cover?: ProjectImage;
  // Second photo, shown when pointing at the project card.
  hoverImage?: string;
  // One row of pictures per Projects.<id>.story item; null leaves that step
  // text-only.
  storyImages?: (ProjectImage[] | null)[];
  links: ProjectLink[];
}

export const mainProjects: MainProject[] = [
  {
    id: "talos",
    slug: "talos",
    setting: "hackathon",
    place: "ERH Physical AI Hackathon",
    years: "2026",
    groups: ["robotics", "software", "electronics"],
    tags: ["ROS2", "Python", "Raspberry Pi 5", "Mecanum drive"],
    cover: {
      src: "/images/projects/talos/climbing.webp",
      width: 1079,
      height: 718,
    },
    hoverImage: "/images/projects/talos/climb-test.webp",
    storyImages: [
      [
        {
          src: "/images/projects/talos/render.webp",
          width: 1920,
          height: 1536,
        },
      ],
      [
        {
          src: "/images/projects/talos/first-night.webp",
          width: 1600,
          height: 1564,
        },
      ],
      [
        {
          src: "/images/projects/talos/climb-test.webp",
          width: 720,
          height: 896,
        },
      ],
      [{ src: "/images/projects/talos/team.webp", width: 1053, height: 1078 }],
    ],
    links: [
      { labelKey: "code", href: "https://github.com/Annnnya/talos_hack" },
      {
        labelKey: "post",
        href: "https://www.linkedin.com/feed/update/urn:li:activity:7521900692014288898/",
      },
    ],
  },
  {
    id: "sortingCell",
    slug: "sorting-cell",
    setting: "hackathon",
    place: "Intel Physical AI Challenge",
    years: "2026",
    groups: ["robotics", "software"],
    tags: ["Python", "OpenVINO", "Anomalib", "SO-101"],
    cover: {
      src: "/images/projects/sorting-cell/cover.webp",
      width: 1080,
      height: 1350,
    },
    hoverImage: "/images/projects/sorting-cell/inspect.webp",
    storyImages: [
      [
        {
          src: "/images/projects/sorting-cell/inspect.webp",
          width: 720,
          height: 810,
        },
        {
          src: "/images/projects/sorting-cell/place.webp",
          width: 720,
          height: 810,
        },
      ],
      null,
      [
        {
          src: "/images/projects/sorting-cell/inspection-view.webp",
          width: 640,
          height: 480,
        },
        {
          src: "/images/projects/sorting-cell/flagged.webp",
          width: 480,
          height: 320,
        },
      ],
      null,
    ],
    links: [
      {
        labelKey: "code",
        href: "https://github.com/leonardoAB1/erh-hackathon-shalemaro",
      },
      {
        labelKey: "dataset",
        href: "https://huggingface.co/datasets/shalemaro-erh/shalemaro-data",
      },
    ],
  },
  {
    id: "crepeFlow",
    slug: "crepeflow",
    setting: "hackathon",
    place: "BaselHack",
    years: "2026",
    groups: ["robotics", "software"],
    tags: ["Python", "ONNX", "ROS2", "Raspberry Pi 5"],
    cover: {
      src: "/images/projects/crepeflow/cover.webp",
      width: 771,
      height: 433,
    },
    storyImages: [
      null,
      [
        {
          src: "/images/projects/crepeflow/camera-view.webp",
          width: 771,
          height: 433,
        },
        {
          src: "/images/projects/crepeflow/top-view.webp",
          width: 433,
          height: 433,
        },
      ],
      [
        {
          src: "/images/projects/crepeflow/flat.webp",
          width: 288,
          height: 288,
        },
        {
          src: "/images/projects/crepeflow/half.webp",
          width: 288,
          height: 288,
        },
        {
          src: "/images/projects/crepeflow/quarter.webp",
          width: 288,
          height: 288,
        },
      ],
      null,
      null,
      null,
    ],
    links: [
      {
        labelKey: "code",
        href: "https://github.com/leonardoAB1/maus-crepe-insights",
      },
    ],
  },
  {
    id: "microQuadruped",
    slug: "micro-quadruped",
    setting: "student",
    place: "Universidad Católica Boliviana",
    years: "2023-2024",
    groups: ["robotics", "mechanics", "software"],
    tags: ["ESP32", "C", "MATLAB", "SolidWorks", "3D Printing"],
    isCutout: true,
    cover: {
      src: "/images/projects/micro-quadruped/cover.webp",
      width: 1536,
      height: 1024,
    },
    storyImages: [
      [
        {
          src: "/images/projects/micro-quadruped/overview.webp",
          width: 1266,
          height: 601,
          isWhole: true,
        },
      ],
      [
        {
          src: "/images/projects/micro-quadruped/leg-drawing.webp",
          width: 1330,
          height: 662,
          isWhole: true,
        },
      ],
      [
        {
          src: "/images/projects/micro-quadruped/workspace-one-leg.webp",
          width: 1203,
          height: 433,
          isWhole: true,
        },
      ],
      [
        {
          src: "/images/projects/micro-quadruped/workspace-four-legs.webp",
          width: 1687,
          height: 856,
          isWhole: true,
        },
      ],
      [
        {
          src: "/images/projects/micro-quadruped/leg-first.webp",
          width: 958,
          height: 800,
        },
        {
          src: "/images/projects/micro-quadruped/leg-next-day.webp",
          width: 507,
          height: 532,
        },
        {
          src: "/images/projects/micro-quadruped/printed-parts.webp",
          width: 1079,
          height: 897,
        },
      ],
      null,
    ],
    links: [
      {
        labelKey: "code",
        href: "https://github.com/leonardoAB1/Micro-Quadruped-Robot",
      },
    ],
  },
  {
    id: "hotPlate",
    slug: "smd-hot-plate",
    setting: "student",
    place: "Universidad Católica Boliviana",
    years: "2022",
    groups: ["electronics"],
    tags: ["Arduino", "MATLAB", "Control"],
    isCutout: true,
    cover: {
      src: "/images/projects/hot-plate/cover.webp",
      width: 1536,
      height: 1024,
    },
    storyImages: [
      [
        {
          src: "/images/projects/hot-plate/first-circuit.webp",
          width: 1200,
          height: 1112,
        },
        {
          src: "/images/projects/hot-plate/inside.webp",
          width: 1200,
          height: 1111,
        },
      ],
      null,
      null,
      [
        {
          src: "/images/projects/hot-plate/curve.webp",
          width: 1002,
          height: 422,
          isWhole: true,
        },
      ],
      null,
    ],
    links: [],
  },
  {
    id: "batteryTrolley",
    slug: "battery-trolley",
    setting: "student",
    place: "Swisscontact, Bolivia",
    groups: ["mechanics"],
    tags: ["SolidWorks", "Stress analysis", "Welding"],
    cover: {
      src: "/images/projects/battery-trolley/cover.webp",
      width: 1280,
      height: 960,
    },
    hoverImage: "/images/projects/battery-trolley/loaded.webp",
    storyImages: [
      null,
      [
        {
          src: "/images/projects/battery-trolley/cad.webp",
          width: 1920,
          height: 960,
          isWhole: true,
        },
      ],
      [
        {
          src: "/images/projects/battery-trolley/loaded.webp",
          width: 1400,
          height: 1050,
        },
        {
          src: "/images/projects/battery-trolley/frame.webp",
          width: 1400,
          height: 1050,
        },
      ],
    ],
    links: [
      {
        labelKey: "brochure",
        href: "https://www.swisscontact.org/_Resources/Persistent/7/8/1/8/7818d54937a6e963e37f64e9094c49979a6cef21/Brochure%20de%20Baterias%20BAPUs.pdf",
      },
    ],
  },
  {
    id: "propellerArm",
    slug: "propeller-arm",
    setting: "student",
    place: "Universidad Católica Boliviana",
    years: "2022",
    groups: ["robotics", "mechanics"],
    tags: ["MATLAB", "Arduino", "SolidWorks", "3D Printing"],
    isCutout: true,
    cover: {
      src: "/images/projects/propeller-arm/cover.webp",
      width: 1680,
      height: 1120,
    },
    storyImages: [
      [
        {
          src: "/images/projects/propeller-arm/first-prototype.webp",
          width: 1400,
          height: 737,
        },
        {
          src: "/images/projects/propeller-arm/new-parts.webp",
          width: 719,
          height: 395,
        },
        {
          src: "/images/projects/propeller-arm/second-prototype.webp",
          width: 1010,
          height: 1100,
        },
      ],
      null,
      [
        {
          src: "/images/projects/propeller-arm/dead-beat.webp",
          width: 1590,
          height: 590,
        },
        {
          src: "/images/projects/propeller-arm/pid.webp",
          width: 968,
          height: 372,
        },
      ],
      null,
    ],
    links: [],
  },
  {
    id: "differentialDriveRobot",
    slug: "differential-robot",
    setting: "student",
    place: "Universidad Católica Boliviana",
    years: "2023",
    groups: ["robotics", "electronics"],
    tags: ["ESP32", "C", "KiCad", "SolidWorks"],
    isCutout: true,
    cover: {
      src: "/images/projects/differential-robot.webp",
      width: 1200,
      height: 800,
    },
    storyImages: [
      [
        {
          src: "/images/projects/differential-robot/before-tuning.webp",
          width: 1280,
          height: 626,
        },
        {
          src: "/images/projects/differential-robot/after-tuning.webp",
          width: 1280,
          height: 640,
        },
      ],
      [
        {
          src: "/images/projects/differential-robot/wheel.webp",
          width: 859,
          height: 749,
        },
        {
          src: "/images/projects/differential-robot/motor-mount.webp",
          width: 623,
          height: 711,
        },
        {
          src: "/images/projects/differential-robot/circuit-board.webp",
          width: 688,
          height: 706,
        },
      ],
      [
        {
          src: "/images/projects/differential-robot/built.webp",
          width: 1600,
          height: 1100,
        },
      ],
      null,
    ],
    links: [],
  },
  {
    id: "smokeDetectorCamera",
    slug: "smoke-detector-camera",
    setting: "student",
    place: "Universidad Católica Boliviana",
    years: "2023",
    groups: ["electronics", "software"],
    tags: ["ESP32-CAM", "C", "Django", "OpenCV", "SolidWorks"],
    isCutout: true,
    cover: {
      src: "/images/projects/smoke-detector-camera.webp",
      width: 1200,
      height: 800,
    },
    storyImages: [
      [
        {
          src: "/images/projects/smoke-detector-camera/mark-0.webp",
          width: 813,
          height: 747,
        },
        {
          src: "/images/projects/smoke-detector-camera/mark-1.webp",
          width: 698,
          height: 696,
        },
        {
          src: "/images/projects/smoke-detector-camera/mark-2.webp",
          width: 710,
          height: 659,
        },
      ],
      [
        {
          src: "/images/projects/smoke-detector-camera/concept.webp",
          width: 1500,
          height: 1297,
          isWhole: true,
        },
      ],
      [
        {
          src: "/images/projects/smoke-detector-camera/mechanism.webp",
          width: 970,
          height: 565,
        },
        {
          src: "/images/projects/smoke-detector-camera/airflow.webp",
          width: 1168,
          height: 613,
        },
      ],
      null,
      null,
    ],
    links: [
      {
        labelKey: "code",
        href: "https://github.com/leonardoAB1/smoke_detector_camera",
      },
    ],
  },
  {
    id: "cryoWriterOne",
    slug: "cryowriter-one",
    setting: "professional",
    place: "cryoWrite",
    years: "2025",
    isOngoing: true,
    groups: ["robotics", "software"],
    tags: ["ROS2", "Python", "PyQt", "PLC", "EtherCAT"],
    cover: {
      src: "/images/projects/cryowriter-one/cover.webp",
      width: 1624,
      height: 975,
    },
    hoverImage: "/images/projects/cryowriter-one/inside.webp",
    storyImages: [
      [
        {
          src: "/images/projects/cryowriter-one/capillary.webp",
          width: 1600,
          height: 1280,
        },
        {
          src: "/images/projects/cryowriter-one/grid.webp",
          width: 422,
          height: 462,
        },
      ],
      [
        {
          src: "/images/projects/cryowriter-one/operator.webp",
          width: 1920,
          height: 1080,
          isWhole: true,
        },
      ],
      null,
      [
        {
          src: "/images/projects/cryowriter-one/inside.webp",
          width: 1920,
          height: 1280,
        },
      ],
      [
        {
          src: "/images/projects/cryowriter-one/lab.webp",
          width: 1920,
          height: 1280,
        },
      ],
    ],
    links: [
      { labelKey: "company", href: "https://www.cryowrite.ch" },
      {
        labelKey: "paper",
        href: "https://www.nature.com/articles/s41467-026-73752-3",
      },
    ],
  },
  {
    id: "chipTestBoard",
    slug: "chip-test-board",
    setting: "professional",
    place: "Lumiphase",
    years: "2024-2025",
    groups: ["electronics"],
    tags: ["PCB", "ESD", "Photonics"],
    cover: {
      src: "/images/projects/chip-test-board/cover.webp",
      width: 1418,
      height: 944,
    },
    links: [],
  },
];

// Every project except the current one, starting with the one after it.
export function otherProjects(current: MainProject): MainProject[] {
  const index = mainProjects.findIndex(({ id }) => id === current.id);
  return [...mainProjects.slice(index + 1), ...mainProjects.slice(0, index)];
}

export const studentProjects: Project[] = [
  {
    id: "canCrusher",
    image: "/images/projects/can-crusher.webp",
    isCutout: true,
    groups: ["mechanics"],
    tags: ["SolidWorks", "Fluidsim", "Electropneumatics"],
  },
  {
    id: "temperatureAlarm",
    image: "/images/projects/temperature-alarm.webp",
    isCutout: true,
    groups: ["electronics"],
    tags: ["Proteus", "PCB", "Analog"],
  },
  {
    id: "covidApp",
    image: "/images/projects/covid-app.webp",
    isCutout: true,
    groups: ["software"],
    tags: ["Python", "Tkinter", "pandas", "matplotlib"],
  },
];
