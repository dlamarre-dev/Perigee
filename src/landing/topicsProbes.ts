/** Guide pages of the active spacecraft around the Sun: probes cruising to a target and observatories at Sun–Earth L1. */
import type { Topic } from './topics';

const L = (en: string, fr: string): { en: string; fr: string } => ({ en, fr });

export const PROBE_TOPICS: readonly Topic[] = [
  {
    id: 'mmx',
    theme: 'deep',
    kind: 'spacecraft',
    target: 'mmx',
    slug: L('where-is-mmx', 'ou-est-mmx'),
    question: L('Where is the MMX spacecraft?', 'Où est la sonde MMX ?'),
    lead: L(
      'JAXA’s MMX is cruising around the Sun towards Mars, to bring back a sample of its moon Phobos; its live distance is computed below.',
      'La sonde MMX de la JAXA voyage autour du Soleil vers Mars, pour rapporter un échantillon de sa lune Phobos ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of JAXA’s MMX probe from the Earth and the Sun, on its way to Mars to bring back a sample of the moon Phobos.',
      'Distance en direct de la sonde MMX de la JAXA à la Terre et au Soleil, en route vers Mars pour rapporter un échantillon de la lune Phobos.',
    ),
    intro: L(
      'MMX, for Martian Moons eXploration, is a Japanese mission launched on 19 October 2026 by an H3 rocket from Tanegashima; two days later it had unfolded its solar panels and was in good health. It is heading for Phobos and Deimos, the two small moons of Mars, which it should reach in 2027 after about a year of cruise around the Sun. It will study both moons up close, then land on Phobos to collect at least 10 grams of its soil and bring them back to the Earth around 2031. This is a sample return: material studied in laboratories on the Earth reveals far more than any instrument a probe can carry. The samples should tell whether these moons are captured asteroids or debris thrown out by a giant impact on Mars.',
      'MMX, pour Martian Moons eXploration, est une mission japonaise lancée le 19 octobre 2026 par une fusée H3 depuis Tanegashima ; deux jours plus tard, elle avait déployé ses panneaux solaires et était en bonne santé. Elle se dirige vers Phobos et Deimos, les deux petites lunes de Mars, qu’elle devrait atteindre en 2027 après environ un an de croisière autour du Soleil. Elle étudiera de près les deux lunes, puis se posera sur Phobos pour y prélever au moins 10 grammes de sol et les rapporter sur Terre vers 2031. C’est un retour d’échantillons : la matière étudiée dans les laboratoires terrestres en révèle bien plus que tout instrument qu’une sonde peut emporter. Les échantillons devraient dire si ces lunes sont des astéroïdes capturés ou des débris projetés par un impact géant sur Mars.',
    ),
    faq: [
      {
        q: L(
          'Why does MMX go to Phobos and not to Mars?',
          'Pourquoi MMX va-t-elle sur Phobos et pas sur Mars ?',
        ),
        a: L(
          'Phobos’s gravity is so weak that taking off again needs very little fuel, while leaving the surface of Mars would need a rocket; and the origin of the moons tells us about the early history of Mars.',
          'La gravité de Phobos est si faible que redécoller demande très peu de carburant, alors que quitter la surface de Mars exigerait une fusée ; et l’origine des lunes renseigne sur la jeunesse de Mars.',
        ),
      },
      {
        q: L('Does MMX carry a rover?', 'MMX emporte-t-elle un rover ?'),
        a: L(
          'Yes: IDEFIX, a small rover built by the French and German space agencies, which should roll on Phobos.',
          'Oui : IDEFIX, un petit rover construit par les agences spatiales française et allemande, qui devrait rouler sur Phobos.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'mmx', follow: true, hideMissions: true },
    related: ['mars-orbiters', 'mars-distance', 'hayabusa2'],
  },
  {
    id: 'osiris-apex',
    theme: 'deep',
    kind: 'spacecraft',
    target: 'osiris-apex',
    slug: L('where-is-osiris-apex', 'ou-est-osiris-apex'),
    question: L('Where is OSIRIS-APEX?', 'Où est OSIRIS-APEX ?'),
    lead: L(
      'NASA’s OSIRIS-APEX, the probe that brought back samples of asteroid Bennu, is travelling around the Sun to meet asteroid Apophis; its live distance is computed below.',
      'La sonde OSIRIS-APEX de la NASA, qui a rapporté des échantillons de l’astéroïde Bénou, voyage autour du Soleil pour rejoindre l’astéroïde Apophis ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of NASA’s OSIRIS-APEX from the Earth and the Sun, on its way to asteroid Apophis after bringing back samples of Bennu.',
      'Distance en direct d’OSIRIS-APEX, de la NASA, à la Terre et au Soleil, en route vers l’astéroïde Apophis après avoir rapporté des échantillons de Bénou.',
    ),
    intro: L(
      'This spacecraft was launched on 8 September 2016 as OSIRIS-REx. It collected dust and pebbles from the surface of asteroid Bennu and dropped them off at the Earth in 2023, in a capsule. Instead of retiring, it was given a new target and a new name: OSIRIS-APEX, for Apophis Explorer. On 13 April 2029, the stony asteroid Apophis will pass about 32,000 km from the Earth’s surface, closer than some satellites. The probe will reach it about a week later and watch how the Earth’s gravity has changed its orbit, its spin and perhaps its surface. To get there, it swings past the Earth three times; each flyby uses our planet’s gravity to bend and adjust its path without burning fuel.',
      'Cette sonde a été lancée le 8 septembre 2016 sous le nom d’OSIRIS-REx. Elle a prélevé de la poussière et des cailloux à la surface de l’astéroïde Bénou et les a déposés sur Terre en 2023, dans une capsule. Plutôt que de prendre sa retraite, elle a reçu une nouvelle cible et un nouveau nom : OSIRIS-APEX, pour Apophis Explorer. Le 13 avril 2029, l’astéroïde rocheux Apophis passera à environ 32 000 km de la surface de la Terre, plus près que certains satellites. La sonde le rejoindra environ une semaine plus tard et observera comment la gravité terrestre a modifié son orbite, sa rotation et peut-être sa surface. Pour y arriver, elle frôle la Terre trois fois ; chaque survol utilise la gravité de notre planète pour courber et ajuster sa trajectoire sans brûler de carburant.',
    ),
    faq: [
      {
        q: L('Will Apophis hit the Earth?', 'Apophis va-t-il percuter la Terre ?'),
        a: L(
          'No: its orbit is now known well enough to rule out any impact in 2029 and for at least the next hundred years.',
          'Non : son orbite est maintenant assez bien connue pour exclure tout impact en 2029 et pendant au moins les cent prochaines années.',
        ),
      },
      {
        q: L('What will OSIRIS-APEX do at Apophis?', 'Que fera OSIRIS-APEX auprès d’Apophis ?'),
        a: L(
          'It will orbit the asteroid for about a year and a half, then fly low and fire its thrusters to stir up dust and rocks and reveal the material beneath.',
          'Elle l’accompagnera pendant environ un an et demi, puis descendra près de lui et allumera ses propulseurs pour soulever poussière et cailloux et révéler la matière en dessous.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'osiris-apex', follow: true, hideMissions: true },
    related: ['hera', 'hayabusa2', 'asteroids'],
  },
  {
    id: 'hera',
    theme: 'deep',
    kind: 'spacecraft',
    target: 'hera',
    slug: L('where-is-hera', 'ou-est-hera'),
    question: L('Where is the Hera spacecraft?', 'Où est la sonde Hera ?'),
    lead: L(
      'ESA’s Hera is the mission to the double asteroid Didymos, whose small moon was struck by NASA’s DART probe; its live distance is computed below.',
      'La sonde Hera de l’ESA est la mission vers l’astéroïde double Didymos, dont la petite lune a été percutée par la sonde DART de la NASA ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of ESA’s Hera probe from the Earth and the Sun, and its survey of Didymos and Dimorphos after NASA’s DART impact.',
      'Distance en direct de la sonde Hera de l’ESA à la Terre et au Soleil, et son étude de Didymos et Dimorphos après l’impact de DART.',
    ),
    intro: L(
      'Hera, launched on 7 October 2024, is Europe’s planetary defence mission. In September 2022, NASA’s DART spacecraft deliberately crashed into Dimorphos, the small moon of the asteroid Didymos, and shortened its orbit: the first time humans moved a natural body in space. Hera’s job is to measure the result in detail, including the crater, the mass of Dimorphos and how its shape changed, so that the experiment becomes a technique we understand well enough to repeat if a dangerous asteroid ever threatens the Earth. ESA planned its arrival for November 2026, followed by a six-month survey with two small CubeSats, Milani and Juventas. Hera is the first probe to visit a binary asteroid, two bodies orbiting each other.',
      'Hera, lancée le 7 octobre 2024, est la mission européenne de défense planétaire. En septembre 2022, la sonde DART de la NASA s’est volontairement écrasée sur Dimorphos, la petite lune de l’astéroïde Didymos, et a raccourci son orbite : la première fois que l’humanité déplaçait un corps naturel dans l’espace. Le rôle d’Hera est d’en mesurer précisément le résultat, dont le cratère, la masse de Dimorphos et le changement de sa forme, pour que l’expérience devienne une technique assez bien comprise pour être répétée si un astéroïde dangereux menaçait un jour la Terre. L’ESA a prévu son arrivée en novembre 2026, suivie de six mois d’étude avec deux petits CubeSats, Milani et Juventas. Hera est la première sonde à visiter un astéroïde double, deux corps qui tournent l’un autour de l’autre.',
    ),
    faq: [
      {
        q: L('Was Didymos a danger to the Earth?', 'Didymos menaçait-il la Terre ?'),
        a: L(
          'No: it was chosen precisely because it poses no threat, so the test could not push it towards us.',
          'Non : il a été choisi justement parce qu’il ne présente aucun danger, si bien que le test ne pouvait pas le pousser vers nous.',
        ),
      },
      {
        q: L(
          'How can a small probe move an asteroid?',
          'Comment une petite sonde peut-elle déplacer un astéroïde ?',
        ),
        a: L(
          'By hitting it very fast: the push is tiny, but a small change in speed, made years in advance, adds up to a large shift in where the asteroid will be.',
          'En le percutant à très grande vitesse : la poussée est minuscule, mais un petit changement de vitesse, fait des années à l’avance, finit par décaler beaucoup la position de l’astéroïde.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'hera', follow: true, hideMissions: true },
    related: ['osiris-apex', 'asteroids', 'hayabusa2'],
  },
  {
    id: 'hayabusa2',
    theme: 'deep',
    kind: 'spacecraft',
    target: 'hayabusa2',
    slug: L('where-is-hayabusa2', 'ou-est-hayabusa2'),
    question: L('Where is Hayabusa2?', 'Où est Hayabusa2 ?'),
    lead: L(
      'JAXA’s Hayabusa2, which brought back samples of asteroid Ryugu, is on an extended voyage around the Sun towards the tiny asteroid 1998 KY26; its live distance is computed below.',
      'La sonde Hayabusa2 de la JAXA, qui a rapporté des échantillons de l’astéroïde Ryugu, poursuit un voyage prolongé autour du Soleil vers le minuscule astéroïde 1998 KY26 ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of JAXA’s Hayabusa2 from the Earth and the Sun, after its Ryugu sample return, on its way to the tiny asteroid 1998 KY26.',
      'Distance en direct de la sonde Hayabusa2 de la JAXA à la Terre et au Soleil, après le retour d’échantillons de Ryugu, en route vers l’astéroïde 1998 KY26.',
    ),
    intro: L(
      'Hayabusa2, a Japanese probe launched on 3 December 2014, explored the carbon-rich asteroid Ryugu and collected material from its surface. In December 2020 it flew past the Earth and released a small capsule that landed in Australia with the samples: grains that hold clues about how the solar system formed and where the Earth’s water and the ingredients of life came from. The mother probe did not come home; it still had fuel, so JAXA sent it on an extended mission called Hayabusa2#. On 5 July 2026 it flew about 400 m from asteroid Torifune, a rehearsal for planetary defence. After passing the Earth in 2027 and 2028, it should reach 1998 KY26, an asteroid only about 11 m wide that spins in about five minutes, in 2031.',
      'Hayabusa2, une sonde japonaise lancée le 3 décembre 2014, a exploré l’astéroïde carboné Ryugu et prélevé de la matière à sa surface. En décembre 2020, elle est passée près de la Terre et a largué une petite capsule qui s’est posée en Australie avec les échantillons : des grains qui gardent la trace de la formation du système solaire et de l’origine de l’eau terrestre et des ingrédients de la vie. La sonde mère n’est pas rentrée ; il lui restait du carburant, et la JAXA l’a lancée dans une mission prolongée baptisée Hayabusa2#. Le 5 juillet 2026, elle est passée à environ 400 m de l’astéroïde Torifune, une répétition de défense planétaire. Après deux passages près de la Terre en 2027 et 2028, elle devrait atteindre en 2031 1998 KY26, un astéroïde d’environ 11 m qui tourne sur lui-même en cinq minutes environ.',
    ),
    faq: [
      {
        q: L(
          'Why bring asteroid samples back to the Earth?',
          'Pourquoi rapporter des échantillons d’astéroïde sur Terre ?',
        ),
        a: L(
          'Laboratories on the Earth have instruments far more powerful than any probe can carry, and samples can be studied again for decades with new techniques.',
          'Les laboratoires terrestres disposent d’instruments bien plus puissants que ceux qu’une sonde peut emporter, et les échantillons peuvent être réétudiés pendant des décennies avec de nouvelles techniques.',
        ),
      },
      {
        q: L('Why go to such a tiny asteroid?', 'Pourquoi aller vers un si petit astéroïde ?'),
        a: L(
          'Small, fast-spinning asteroids are the most common kind to come near the Earth, yet none has been visited; knowing them helps to plan how to deflect one.',
          'Les petits astéroïdes qui tournent vite sont les plus nombreux à frôler la Terre, mais aucun n’a été visité ; les connaître aide à prévoir comment en dévier un.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'hayabusa2', follow: true, hideMissions: true },
    related: ['osiris-apex', 'mmx', 'asteroids'],
  },
  {
    id: 'aditya-l1',
    theme: 'deep',
    kind: 'spacecraft',
    target: 'aditya-l1',
    slug: L('where-is-aditya-l1', 'ou-est-aditya-l1'),
    question: L('Where is Aditya-L1?', 'Où est Aditya-L1 ?'),
    lead: L(
      'ISRO’s Aditya-L1 watches the Sun from a halo orbit around the L1 point, about 1.5 million km from the Earth towards the Sun; its live distance is computed below.',
      'L’observatoire Aditya-L1 de l’ISRO surveille le Soleil depuis une orbite de halo autour du point L1, à environ 1,5 million de km de la Terre en direction du Soleil ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of India’s Aditya-L1 solar observatory from the Earth and the Sun, on its orbit around the Sun–Earth L1 point.',
      'Distance en direct de l’observatoire solaire indien Aditya-L1 à la Terre et au Soleil, sur son orbite autour du point L1 Soleil–Terre.',
    ),
    intro: L(
      'Aditya-L1, launched on 2 September 2023, is India’s first space observatory dedicated to the Sun; Aditya is a Sanskrit name for the Sun. Since 6 January 2024 it has circled the Sun–Earth L1 point, about 1.5 million km from the Earth towards the Sun. At L1, the pulls of the Sun and the Earth combine so that a spacecraft goes around the Sun in exactly one year, keeping pace with the Earth: it stays between the two, and the Sun is never hidden by the Earth or the Moon. From there Aditya-L1 studies the Sun’s upper layers, the chromosphere and the corona, what triggers solar flares and huge eruptions, and samples the solar wind on its way to us.',
      'Aditya-L1, lancé le 2 septembre 2023, est le premier observatoire spatial indien consacré au Soleil ; Aditya est un nom sanskrit du Soleil. Depuis le 6 janvier 2024, il tourne autour du point L1 Soleil–Terre, à environ 1,5 million de km de la Terre en direction du Soleil. En L1, les attractions du Soleil et de la Terre se combinent de sorte qu’un engin fait le tour du Soleil en exactement un an, au même rythme que la Terre : il reste entre les deux, et le Soleil n’est jamais caché par la Terre ni par la Lune. De là, Aditya-L1 étudie les couches supérieures du Soleil, la chromosphère et la couronne, ce qui déclenche les éruptions solaires et les énormes éjections de matière, et analyse le vent solaire qui file vers nous.',
    ),
    faq: [
      {
        q: L('What is a halo orbit?', 'Qu’est-ce qu’une orbite de halo ?'),
        a: L(
          'A loop around the L1 point, which is an empty place in space; seen from the Earth, the spacecraft circles around the Sun’s disc rather than crossing it, which keeps its radio signal clear of the Sun’s noise.',
          'Une boucle autour du point L1, qui est un endroit vide de l’espace ; vu de la Terre, l’engin tourne autour du disque du Soleil au lieu de passer devant, ce qui protège son signal radio du bruit solaire.',
        ),
      },
      {
        q: L('Why watch the Sun from space?', 'Pourquoi observer le Soleil depuis l’espace ?'),
        a: L(
          'Our atmosphere blocks the ultraviolet and X-rays where the hot corona and flares shine, and space offers a view with no night and no clouds.',
          'Notre atmosphère arrête l’ultraviolet et les rayons X où brillent la couronne brûlante et les éruptions, et l’espace offre une vue sans nuit ni nuages.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'aditya-l1', follow: true, hideMissions: true },
    related: ['soho', 'sun', 'imap'],
  },
  {
    id: 'soho',
    theme: 'deep',
    kind: 'spacecraft',
    target: 'soho',
    slug: L('where-is-soho', 'ou-est-soho'),
    question: L('Where is the SOHO observatory?', 'Où est l’observatoire SOHO ?'),
    lead: L(
      'SOHO, the ESA–NASA solar observatory launched in 1995, watches the Sun from around the L1 point, between the Earth and the Sun; its live distance is computed below.',
      'SOHO, l’observatoire solaire de l’ESA et de la NASA lancé en 1995, surveille le Soleil depuis les environs du point L1, entre la Terre et le Soleil ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the ESA–NASA SOHO solar observatory from the Earth and the Sun, near the L1 point, and what it has taught us.',
      'Distance en direct de l’observatoire solaire SOHO de l’ESA et de la NASA à la Terre et au Soleil, près du point L1, et ce qu’il nous a appris.',
    ),
    intro: L(
      'SOHO, the Solar and Heliospheric Observatory, was launched on 2 December 1995 by ESA and NASA and still works, far beyond its planned lifetime; ESA extended it once more in June 2026. It loops around the Sun–Earth L1 point, about 1.5 million km from the Earth towards the Sun, where it sees the Sun day and night. It studies the Sun from its hidden interior, probed through the vibrations of its surface much as earthquakes reveal the inside of the Earth, out to the corona and the solar wind. A coronagraph, a disc that blocks the bright Sun like a hand held up against it, lets SOHO see solar storms leaving the Sun, which helps forecast space weather. It has also spotted thousands of comets passing near the Sun.',
      'SOHO, l’observatoire solaire et héliosphérique, a été lancé le 2 décembre 1995 par l’ESA et la NASA et fonctionne encore, bien au-delà de sa durée prévue ; l’ESA l’a encore prolongé en juin 2026. Il décrit des boucles autour du point L1 Soleil–Terre, à environ 1,5 million de km de la Terre en direction du Soleil, d’où il voit le Soleil jour et nuit. Il étudie l’astre depuis son intérieur caché, sondé grâce aux vibrations de sa surface comme les séismes révèlent l’intérieur de la Terre, jusqu’à la couronne et au vent solaire. Un coronographe, un disque qui masque le Soleil éblouissant comme une main levée devant lui, permet à SOHO de voir partir les tempêtes solaires, ce qui aide à prévoir la météo spatiale. Il a aussi repéré des milliers de comètes passant près du Soleil.',
    ),
    faq: [
      {
        q: L(
          'Who discovers the comets in SOHO’s images?',
          'Qui découvre les comètes dans les images de SOHO ?',
        ),
        a: L(
          'Mostly volunteers: SOHO’s images are public, and amateurs around the world search them for faint comets grazing the Sun.',
          'Surtout des bénévoles : les images de SOHO sont publiques, et des amateurs du monde entier y cherchent les faibles comètes qui frôlent le Soleil.',
        ),
      },
      {
        q: L('What is space weather?', 'Qu’est-ce que la météo spatiale ?'),
        a: L(
          'The effects of the Sun’s eruptions and wind around the Earth: auroras, but also disturbances to satellites, radio links and power grids.',
          'Les effets des éruptions et du vent du Soleil autour de la Terre : les aurores, mais aussi des perturbations des satellites, des liaisons radio et des réseaux électriques.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'soho', follow: true, hideMissions: true },
    related: ['sun', 'aditya-l1', 'stereo-a'],
  },
  {
    id: 'imap',
    theme: 'deep',
    kind: 'spacecraft',
    target: 'imap',
    slug: L('where-is-imap', 'ou-est-imap'),
    question: L('Where is the IMAP spacecraft?', 'Où est la sonde IMAP ?'),
    lead: L(
      'NASA’s IMAP orbits near the Sun–Earth L1 point, from where it maps the edge of the Sun’s bubble in space; its live distance is computed below.',
      'La sonde IMAP de la NASA tourne près du point L1 Soleil–Terre, d’où elle cartographie la frontière de la bulle du Soleil dans l’espace ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of NASA’s IMAP from the Earth and the Sun, near the L1 point, and how it maps the heliosphere’s edge.',
      'Distance en direct de la sonde IMAP de la NASA à la Terre et au Soleil, près du point L1, et sa carte de la frontière de l’héliosphère.',
    ),
    intro: L(
      'IMAP, the Interstellar Mapping and Acceleration Probe, was launched on 24 September 2025 with two other spacecraft, Carruthers and SWFO-L1, and reached its orbit around the Sun–Earth L1 point in January 2026. The Sun blows a wind of charged particles that inflates a giant bubble around the solar system, the heliosphere; where it meets the gas between the stars lies its frontier, which only the two Voyagers have crossed. IMAP maps that distant edge without going there: it catches neutral atoms that fly straight back from the frontier, like light from a distant object, and builds images from them. It also studies how the Sun speeds up particles and sends real-time solar wind data that improve space-weather forecasts.',
      'IMAP, pour Interstellar Mapping and Acceleration Probe, a été lancée le 24 septembre 2025 avec deux autres engins, Carruthers et SWFO-L1, et a atteint son orbite autour du point L1 Soleil–Terre en janvier 2026. Le Soleil souffle un vent de particules chargées qui gonfle une bulle géante autour du système solaire, l’héliosphère ; là où elle rencontre le gaz entre les étoiles se trouve sa frontière, que seules les deux sondes Voyager ont franchie. IMAP cartographie cette limite lointaine sans s’y rendre : elle capte des atomes neutres qui reviennent en ligne droite depuis la frontière, comme la lumière d’un objet lointain, et en tire des images. Elle étudie aussi comment le Soleil accélère les particules et transmet en temps réel des données sur le vent solaire qui améliorent les prévisions de météo spatiale.',
    ),
    faq: [
      {
        q: L('Why catch neutral atoms?', 'Pourquoi capter des atomes neutres ?'),
        a: L(
          'Charged particles are steered by magnetic fields and lose track of where they came from; neutral atoms travel in straight lines, so their direction points back to their place of origin.',
          'Les particules chargées sont déviées par les champs magnétiques et perdent la trace de leur origine ; les atomes neutres voyagent en ligne droite, donc leur direction indique d’où ils viennent.',
        ),
      },
      {
        q: L('Why does the heliosphere matter?', 'À quoi sert l’héliosphère ?'),
        a: L(
          'It shields the planets from much of the cosmic radiation coming from the rest of the galaxy.',
          'Elle protège les planètes d’une grande partie du rayonnement cosmique venu du reste de la galaxie.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'imap', follow: true, hideMissions: true },
    related: ['voyager-1', 'carruthers', 'soho'],
  },
  {
    id: 'carruthers',
    theme: 'deep',
    kind: 'spacecraft',
    target: 'carruthers',
    slug: L('where-is-carruthers', 'ou-est-carruthers'),
    question: L('Where is the Carruthers Geocorona Observatory?', 'Où est l’observatoire Carruthers ?'),
    lead: L(
      'NASA’s Carruthers Geocorona Observatory looks back at the Earth from around the L1 point, to photograph the faint glow of its outermost atmosphere; its live distance is computed below.',
      'L’observatoire Carruthers de la NASA regarde la Terre depuis les environs du point L1, pour photographier la faible lueur de sa plus haute atmosphère ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of NASA’s Carruthers Geocorona Observatory from the Earth, near the L1 point, and how it images the Earth’s exosphere.',
      'Distance en direct de l’observatoire Carruthers de la NASA à la Terre, près du point L1, et ses images de l’exosphère terrestre.',
    ),
    intro: L(
      'Carruthers was launched on 24 September 2025 with IMAP and reached its orbit around the Sun–Earth L1 point in January 2026. Unlike its neighbours, it does not look at the Sun: it turns around to watch the Earth. Our atmosphere does not stop at a sharp edge. Its outermost layer, the exosphere, is a thin cloud of hydrogen atoms that reaches far into space and glows faintly in ultraviolet light; this glow is called the geocorona. Only from far away can the whole cloud be seen at once. Carruthers measures its shape, size and density, how solar storms reshape it, and how hydrogen from water vapour low in the atmosphere climbs so high. Its main mission runs until about March 2028.',
      'Carruthers a été lancé le 24 septembre 2025 avec IMAP et a atteint son orbite autour du point L1 Soleil–Terre en janvier 2026. Contrairement à ses voisins, il ne regarde pas le Soleil : il se retourne pour observer la Terre. Notre atmosphère ne s’arrête pas net. Sa couche la plus externe, l’exosphère, est un mince nuage d’atomes d’hydrogène qui s’étend loin dans l’espace et brille faiblement en ultraviolet ; cette lueur s’appelle la géocouronne. Ce n’est que de très loin qu’on peut voir le nuage en entier. Carruthers mesure sa forme, sa taille et sa densité, la façon dont les tempêtes solaires le modifient, et comment l’hydrogène issu de la vapeur d’eau des basses couches monte si haut. Sa mission principale court jusque vers mars 2028.',
    ),
    faq: [
      {
        q: L('Who was Carruthers?', 'Qui était Carruthers ?'),
        a: L(
          'George Carruthers, an American scientist who built the ultraviolet camera that Apollo 16 astronauts set up on the Moon in 1972; it took the first pictures of the geocorona from afar.',
          'George Carruthers, un scientifique américain qui a construit la caméra ultraviolette installée sur la Lune par les astronautes d’Apollo 16 en 1972 ; elle a pris les premières images de la géocouronne vue de loin.',
        ),
      },
      {
        q: L('Can we see the geocorona with our eyes?', 'Peut-on voir la géocouronne à l’œil nu ?'),
        a: L(
          'No: it shines only in ultraviolet light, which our eyes cannot see and which the lower atmosphere absorbs.',
          'Non : elle ne brille qu’en ultraviolet, une lumière que nos yeux ne voient pas et que la basse atmosphère absorbe.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'carruthers', follow: true, hideMissions: true },
    related: ['imap', 'aditya-l1', 'moon-distance'],
  },
  {
    id: 'stereo-a',
    theme: 'deep',
    kind: 'spacecraft',
    target: 'stereo-a',
    slug: L('where-is-stereo-a', 'ou-est-stereo-a'),
    question: L('Where is STEREO-A?', 'Où est STEREO-A ?'),
    lead: L(
      'NASA’s STEREO-A orbits the Sun on a path close to the Earth’s, watching the Sun from a different angle than we do; its live distance is computed below.',
      'La sonde STEREO-A de la NASA tourne autour du Soleil sur une orbite proche de celle de la Terre, et voit le Soleil sous un autre angle que nous ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of NASA’s STEREO-A solar observatory from the Earth and the Sun, and the side views of the Sun it gives.',
      'Distance en direct de l’observatoire solaire STEREO-A de la NASA à la Terre et au Soleil, et les vues de côté du Soleil qu’il offre.',
    ),
    intro: L(
      'STEREO, launched on 26 October 2006, was a pair of nearly identical spacecraft placed on orbits around the Sun: one ahead of the Earth (A) and one behind it (B). Like our two eyes, two viewpoints gave the first three-dimensional views of the Sun and of the giant eruptions it throws into space, called coronal mass ejections. Contact with STEREO-B was lost in 2014, but STEREO-A still works. Its orbit is slightly smaller than the Earth’s, so it takes a little less than a year to go around the Sun and slowly drifts relative to our planet. That is why its live distance from the Earth changes over the years: at times it sees the side of the Sun that faces away from us.',
      'STEREO, lancée le 26 octobre 2006, était une paire d’engins presque identiques placés en orbite autour du Soleil : l’un en avance sur la Terre (A), l’autre en retard (B). Comme nos deux yeux, ces deux points de vue ont donné les premières vues en relief du Soleil et des éruptions géantes qu’il lance dans l’espace, les éjections de masse coronale. Le contact avec STEREO-B a été perdu en 2014, mais STEREO-A fonctionne encore. Son orbite est un peu plus petite que celle de la Terre : il fait le tour du Soleil en un peu moins d’un an et se décale lentement par rapport à notre planète. C’est pourquoi sa distance à la Terre change au fil des ans : par moments, il voit la face du Soleil qui nous est cachée.',
    ),
    faq: [
      {
        q: L('Why look at the Sun from the side?', 'Pourquoi regarder le Soleil de côté ?'),
        a: L(
          'An eruption heading straight for the Earth is hard to measure head-on; seen from the side, its speed and direction show clearly, which improves the forecast of its arrival.',
          'Une éruption qui fonce droit vers la Terre est difficile à mesurer de face ; vue de côté, sa vitesse et sa direction se lisent clairement, ce qui améliore la prévision de son arrivée.',
        ),
      },
      {
        q: L('What happened to STEREO-B?', 'Qu’est devenue STEREO-B ?'),
        a: L(
          'Contact was lost in 2014; it still travels around the Sun, but it no longer answers.',
          'Le contact a été perdu en 2014 ; elle tourne toujours autour du Soleil, mais ne répond plus.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'stereo-a', follow: true, hideMissions: true },
    related: ['soho', 'solar-orbiter', 'parker'],
  },
];
