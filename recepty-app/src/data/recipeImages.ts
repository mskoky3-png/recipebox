import { ImageSourcePropType } from 'react-native';

export const RECIPE_IMAGES: Record<string, ImageSourcePropType> = {
  // Aktivní fotky (soubor MUSÍ existovat v assets/recipes/ s úplně stejným názvem i koncovkou)
  bolognese: require('../../assets/recipes/bolognese.jpeg'),
  kure_smetana: require('../../assets/recipes/kure_smetana.jpeg'),

  // Další fotky odkomentuj (smaž // na začátku řádku) vždy až poté, co soubor uložíš do assets/recipes/
aglio_olio: require('../../assets/recipes/aglio_olio.jpeg'),
losos_kopr_bataty: require('../../assets/recipes/losos_kopr_bataty.jpeg'),
poke_losos: require('../../assets/recipes/poke_losos.jpeg'),
kureci_kari: require('../../assets/recipes/kureci_kari.jpeg'),
cockova_polevka: require('../../assets/recipes/cockova_polevka.jpeg'),
kremova_cesnecka: require('../../assets/recipes/kremova_cesnecka.jpeg'),
  // shakshuka: require('../../assets/recipes/shakshuka.jpg'),
  // avokado_toast: require('../../assets/recipes/avokado_toast.jpg'),
  // ovesna_kase: require('../../assets/recipes/ovesna_kase.jpg'),
  // tvarohove_livance: require('../../assets/recipes/tvarohove_livance.jpg'),
  // rizoto_zampiony: require('../../assets/recipes/rizoto_zampiony.jpg'),
  // kureci_tortilla: require('../../assets/recipes/kureci_tortilla.jpg'),
  // penne_kure_spenat: require('../../assets/recipes/penne_kure_spenat.jpg'),
  // chilli_con_carne: require('../../assets/recipes/chilli_con_carne.jpg'),
  // veprove_paprika: require('../../assets/recipes/veprove_paprika.jpg'),
  // tunakovy_salat: require('../../assets/recipes/tunakovy_salat.jpg'),
  // cizrna_kari: require('../../assets/recipes/cizrna_kari.jpg'),
  // cottage_omeleta: require('../../assets/recipes/cottage_omeleta.jpg'),
  // cuketove_bramboraky: require('../../assets/recipes/cuketove_bramboraky.jpg'),
  // zapecena_feta_penne: require('../../assets/recipes/zapecena_feta_penne.jpg'),
  // kureci_stirfry: require('../../assets/recipes/kureci_stirfry.jpg'),
  // koprovka_vejce: require('../../assets/recipes/koprovka_vejce.jpg'),
  // hovezi_kulicky_rajcata: require('../../assets/recipes/hovezi_kulicky_rajcata.jpg'),
  // bramboracka_zampiony: require('../../assets/recipes/bramboracka_zampiony.jpg'),
  // losos_citron_penne: require('../../assets/recipes/losos_citron_penne.jpg'),
  // quesadilla_fazole: require('../../assets/recipes/quesadilla_fazole.jpg'),
  // cizrnovy_salat_avokado: require('../../assets/recipes/cizrnovy_salat_avokado.jpg'),
  // bananove_palacinky: require('../../assets/recipes/bananove_palacinky.jpg'),
};
