const R2_BASE_URL =
  "https://pub-5dfa651d68b64572be902bcfec67bb62.r2.dev";

export const gallerySections = [
  {
    folder: "Checkpoint-Pictures-Optimized",
    title: "Gallery",
    routes: [
      {
        folder: "swimming-pool",
        images: Array.from({ length: 2 }, (_, i) =>
          `${R2_BASE_URL}/Checkpoint-Pictures-Optimized/swimming-pool/${i + 1}.webp`
        ),
      },
      {
        folder: "Movie-Theater",
        images: Array.from({ length: 2 }, (_, i) =>
          `${R2_BASE_URL}/Checkpoint-Pictures-Optimized/Movie-Theater/${i + 1}.webp`
        ),
      },
      {
        folder: "gym & steam Bath",
        images: Array.from({ length: 5 }, (_, i) =>
          `${R2_BASE_URL}/Checkpoint-Pictures-Optimized/gym%20%26%20steam%20Bath/${i + 1}.webp`
        ),
      },
      {
        folder: "playground",
        images: Array.from({ length: 2 }, (_, i) =>
          `${R2_BASE_URL}/Checkpoint-Pictures-Optimized/playground/${i + 1}.webp`
        ),
      },
      {
        folder: "restaurant-area",
        images: Array.from({ length: 4 }, (_, i) =>
          `${R2_BASE_URL}/Checkpoint-Pictures-Optimized/restaurant-area/${i + 1}.webp`
        ),
      },
      {
        folder: "Billards-and-table-tennis",
        images: Array.from({ length: 5 }, (_, i) =>
          `${R2_BASE_URL}/Checkpoint-Pictures-Optimized/Billards-and-table-tennis/${i + 1}.webp`
        ),
      },
      {
        folder: "Gaming-lounge",
        images: Array.from({ length: 17 }, (_, i) =>
          `${R2_BASE_URL}/Checkpoint-Pictures-Optimized/Gaming-lounge/${i + 1}.webp`
        ),
      },
    ],
  },
];




const resturant = {
  images: [
    "https://pub-5dfa651d68b64572be902bcfec67bb62.r2.dev/5.webp",
    "https://pub-5dfa651d68b64572be902bcfec67bb62.r2.dev/4.webp",
  ],
};

const gaming = {
  images: [
    "https://pub-5dfa651d68b64572be902bcfec67bb62.r2.dev/3.webp",
    "https://pub-5dfa651d68b64572be902bcfec67bb62.r2.dev/1.webp",
    "https://pub-5dfa651d68b64572be902bcfec67bb62.r2.dev/2.webp",
  ],
};

const others = {
  images: [],
};


export {
  gallerySections,
  resturant,
  gaming,
  others
};
