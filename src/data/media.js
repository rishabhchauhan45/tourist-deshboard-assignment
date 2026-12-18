// Centralized media catalog featuring verified Wikimedia Commons Indian Himalayan
// photography and VP9 WebM video assets stored locally under public/media/

export const HERO_MEDIA = {
  dashboardVideo: '/media/himalayas-hero.webm',
  dashboardPoster: '/media/hero-ladakh.jpg',
  loginVideo: '/media/himalayas-hero.webm',
  loginPoster: '/media/treks/kedarkantha.jpg',
  alt: 'Snow-capped Indian Himalayan mountain peaks and alpine valleys',
};

export const DESTINATION_PHOTOS = {
  ladakh: {
    src: '/media/hero-ladakh.jpg',
    title: 'Trans-Himalayan Range, Leh Ladakh',
    region: 'Ladakh',
  },
  kedarkantha: {
    src: '/media/treks/kedarkantha.jpg',
    title: 'Kedarkantha Winter Summit, Uttarkashi',
    region: 'Uttarakhand',
  },
  hampta: {
    src: '/media/treks/hampta-pass.jpg',
    title: 'Hampta Pass Alpine Corridor, Manali',
    region: 'Himachal Pradesh',
  },
  valleyOfFlowers: {
    src: '/media/treks/valley-of-flowers.jpg',
    title: 'Valley of Flowers National Park, Chamoli',
    region: 'Uttarakhand',
  },
  spiti: {
    src: '/media/treks/spiti-valley.jpg',
    title: 'Spiti River & High Desert Cliffs, Kaza',
    region: 'Himachal Pradesh',
  },
  pangong: {
    src: '/media/treks/pangong-lake.jpg',
    title: 'Pangong Tso Alpine Lake, Changthang',
    region: 'Ladakh',
  },
  munnar: {
    src: '/media/treks/munnar.jpg',
    title: 'Munnar Misty Tea Highlands, Idukki',
    region: 'Kerala',
  },
  tawang: {
    src: '/media/treks/tawang.jpg',
    title: 'Tawang Himalayan Monastery & Ridges',
    region: 'Arunachal Pradesh',
  },
  kanchenjunga: {
    src: '/media/treks/kanchenjunga.jpg',
    title: 'Kanchenjunga Dawn View, Darjeeling',
    region: 'West Bengal',
  },
  rishikesh: {
    src: '/media/treks/rishikesh.jpg',
    title: 'Rishikesh Ganga & Himalayan Foothills',
    region: 'Uttarakhand',
  },
  nainital: {
    src: '/media/treks/nainital.jpg',
    title: 'Kumaon Lakes & Pine Ridges, Nainital',
    region: 'Uttarakhand',
  },
  shillong: {
    src: '/media/treks/shillong.jpg',
    title: 'Khasi Hills Escarpment, Shillong',
    region: 'Meghalaya',
  },
  goechala: {
    src: '/media/treks/goechala.jpg',
    title: 'Goechala High Pass Trail, Sikkim',
    region: 'Sikkim',
  },
};

export const TREK_GALLERY_LIST = Object.values(DESTINATION_PHOTOS);

export function getPhotoForLocation(locationText = '', fallbackIndex = 0) {
  const lower = String(locationText).toLowerCase();
  if (lower.includes('kedarkantha') || lower.includes('uttarkashi') || lower.includes('har ki dun') || lower.includes('dayara')) {
    return DESTINATION_PHOTOS.kedarkantha;
  }
  if (lower.includes('hampta') || lower.includes('manali') || lower.includes('bhrigu') || lower.includes('beas') || lower.includes('kasol') || lower.includes('kullu')) {
    return DESTINATION_PHOTOS.hampta;
  }
  if (lower.includes('valley of flowers') || lower.includes('auli') || lower.includes('chopta') || lower.includes('kuari') || lower.includes('joshimath')) {
    return DESTINATION_PHOTOS.valleyOfFlowers;
  }
  if (lower.includes('spiti') || lower.includes('pin parvati') || lower.includes('kinnaur')) {
    return DESTINATION_PHOTOS.spiti;
  }
  if (lower.includes('pangong') || lower.includes('nubra')) {
    return DESTINATION_PHOTOS.pangong;
  }
  if (lower.includes('leh') || lower.includes('ladakh') || lower.includes('zanskar') || lower.includes('markha')) {
    return DESTINATION_PHOTOS.ladakh;
  }
  if (lower.includes('munnar') || lower.includes('wayanad') || lower.includes('coorg') || lower.includes('ooty') || lower.includes('kodaikanal')) {
    return DESTINATION_PHOTOS.munnar;
  }
  if (lower.includes('tawang') || lower.includes('ziro') || lower.includes('arunachal')) {
    return DESTINATION_PHOTOS.tawang;
  }
  if (lower.includes('darjeeling') || lower.includes('kanchenjunga')) {
    return DESTINATION_PHOTOS.kanchenjunga;
  }
  if (lower.includes('goechala') || lower.includes('sikkim') || lower.includes('gangtok')) {
    return DESTINATION_PHOTOS.goechala;
  }
  if (lower.includes('rishikesh') || lower.includes('mussoorie') || lower.includes('dehradun')) {
    return DESTINATION_PHOTOS.rishikesh;
  }
  if (lower.includes('nainital') || lower.includes('kumaon')) {
    return DESTINATION_PHOTOS.nainital;
  }
  if (lower.includes('shillong') || lower.includes('meghalaya') || lower.includes('cherrapunji')) {
    return DESTINATION_PHOTOS.shillong;
  }
  return TREK_GALLERY_LIST[Math.abs(fallbackIndex) % TREK_GALLERY_LIST.length];
}
