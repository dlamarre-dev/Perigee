/** Guide pages about one spacecraft orbiting the Moon or Mars (themes `moon` and `mars`). */
import type { Topic } from './topics';

const L = (en: string, fr: string): { en: string; fr: string } => ({ en, fr });

export const MOON_ORBITER_TOPICS: readonly Topic[] = [
  {
    id: 'lro',
    theme: 'moon',
    kind: 'spacecraft',
    target: 'lro',
    slug: L('where-is-lro', 'ou-est-lro'),
    question: L(
      'Where is the Lunar Reconnaissance Orbiter (LRO)?',
      'Où est le Lunar Reconnaissance Orbiter (LRO) ?',
    ),
    lead: L(
      'NASA’s Lunar Reconnaissance Orbiter circles the Moon in a low orbit over its poles, mapping the whole surface; its live position is computed below.',
      'Le Lunar Reconnaissance Orbiter de la NASA tourne autour de la Lune sur une orbite basse qui passe au-dessus des pôles et cartographie toute sa surface ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live position of NASA’s LRO around the Moon: altitude, speed and distance from the Earth, and how it maps the lunar surface.',
      'Position en direct du LRO de la NASA autour de la Lune : altitude, vitesse et distance à la Terre, et comment il cartographie la surface lunaire.',
    ),
    intro: L(
      'The Lunar Reconnaissance Orbiter, or LRO, was launched on 18 June 2009 to map the Moon in great detail before new crews and robots go back. It flies a low orbit that passes over the north and south poles. While LRO goes round and round, the Moon slowly turns beneath it, so after a month its cameras have seen every part of the surface. Its instruments measure the shape of the ground, its temperature and its radiation, which helps choose safe landing sites. LRO has photographed the Apollo landing sites, with the astronauts’ footpaths still visible, and it looks for water ice in polar craters where sunlight never reaches.',
      'Le Lunar Reconnaissance Orbiter, ou LRO, a été lancé le 18 juin 2009 pour cartographier la Lune en détail avant le retour d’équipages et de robots. Il suit une orbite basse qui passe au-dessus des pôles Nord et Sud. Pendant que LRO tourne, la Lune pivote lentement sous lui : en un mois, ses caméras ont vu toute la surface. Ses instruments mesurent le relief, la température et les radiations, ce qui aide à choisir des sites d’atterrissage sûrs. LRO a photographié les sites d’alunissage d’Apollo, où l’on distingue encore les sentiers des astronautes, et il cherche de la glace d’eau dans les cratères polaires que le Soleil n’éclaire jamais.',
    ),
    faq: [
      {
        q: L('Why does LRO fly over the poles?', 'Pourquoi LRO passe-t-il au-dessus des pôles ?'),
        a: L(
          'A polar orbit crosses every latitude, and as the Moon turns beneath it, the spacecraft ends up seeing the whole surface, poles included.',
          'Une orbite polaire franchit toutes les latitudes et, comme la Lune tourne sous elle, la sonde finit par voir toute la surface, pôles compris.',
        ),
      },
      {
        q: L('Can LRO see the Apollo flags?', 'LRO peut-il voir les drapeaux d’Apollo ?'),
        a: L(
          'Its sharpest camera has photographed the Apollo sites: the descent stages, the rovers and the astronauts’ tracks show clearly, and the shadows of some flags can be made out.',
          'Sa caméra la plus précise a photographié les sites Apollo : on y voit nettement les étages de descente, les jeeps et les traces des astronautes, et on devine l’ombre de certains drapeaux.',
        ),
      },
    ],
    view: { view: 'moon', sel: 'lro', follow: true, hideMissions: true },
    related: ['moon-orbiters', 'apollo-sites', 'danuri'],
  },
  {
    id: 'chandrayaan-2',
    theme: 'moon',
    kind: 'spacecraft',
    target: 'chandrayaan-2',
    slug: L('where-is-chandrayaan-2', 'ou-est-chandrayaan-2'),
    question: L('Where is the Chandrayaan-2 orbiter?', 'Où est l’orbiteur de Chandrayaan-2 ?'),
    lead: L(
      'The orbiter of India’s Chandrayaan-2 mission circles the Moon in a low orbit over its poles; its live position is computed below.',
      'L’orbiteur de la mission indienne Chandrayaan-2 tourne autour de la Lune sur une orbite basse qui passe au-dessus des pôles ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live position of India’s Chandrayaan-2 orbiter around the Moon: altitude, speed and distance from the Earth, and what it studies.',
      'Position en direct de l’orbiteur indien Chandrayaan-2 autour de la Lune : altitude, vitesse et distance à la Terre, et ce qu’il étudie.',
    ),
    intro: L(
      'Chandrayaan-2 was launched by the Indian Space Research Organisation (ISRO) on 22 July 2019. It carried an orbiter, a lander called Vikram and a small rover. The landing attempt failed in September 2019, but the orbiter, the part that stays in space, was not affected. It circles the Moon about 100 km above the ground on a path that passes over both poles. Its eight instruments map the minerals and chemical elements of the surface, look for water molecules and ice near the poles, and study the Moon’s extremely thin atmosphere. It was planned to work for seven years; ISRO still describes it carrying out its science.',
      'Chandrayaan-2 a été lancée par l’Organisation indienne de recherche spatiale (ISRO) le 22 juillet 2019. Elle emportait un orbiteur, un atterrisseur nommé Vikram et un petit rover. La tentative d’alunissage a échoué en septembre 2019, mais l’orbiteur, la partie qui reste dans l’espace, n’a pas été touché. Il tourne autour de la Lune à environ 100 km du sol, sur une trajectoire qui passe au-dessus des deux pôles. Ses huit instruments cartographient les minéraux et les éléments chimiques de la surface, cherchent des molécules d’eau et de la glace près des pôles et étudient l’atmosphère extrêmement ténue de la Lune. Prévu pour fonctionner sept ans, il poursuit ses mesures selon l’ISRO.',
    ),
    faq: [
      {
        q: L(
          'What is the difference between an orbiter and a lander?',
          'Quelle différence entre un orbiteur et un atterrisseur ?',
        ),
        a: L(
          'An orbiter keeps circling the Moon and observes it from above; a lander descends to the surface and studies one place up close.',
          'Un orbiteur reste en orbite et observe la Lune d’en haut ; un atterrisseur descend à la surface et étudie un seul endroit de près.',
        ),
      },
      {
        q: L('Did India land on the Moon later?', 'L’Inde s’est-elle posée sur la Lune ensuite ?'),
        a: L(
          'Yes: Chandrayaan-3 landed near the Moon’s south pole on 23 August 2023, and the Chandrayaan-2 orbiter served as a backup link with its lander.',
          'Oui : Chandrayaan-3 s’est posée près du pôle Sud de la Lune le 23 août 2023, et l’orbiteur de Chandrayaan-2 a servi de liaison de secours avec son atterrisseur.',
        ),
      },
    ],
    view: { view: 'moon', sel: 'chandrayaan-2', follow: true, hideMissions: true },
    related: ['moon-orbiters', 'danuri', 'lro'],
  },
  {
    id: 'danuri',
    theme: 'moon',
    kind: 'spacecraft',
    target: 'danuri',
    slug: L('where-is-danuri', 'ou-est-danuri'),
    question: L(
      'Where is Danuri, the Korea Pathfinder Lunar Orbiter?',
      'Où est Danuri, l’orbiteur lunaire coréen ?',
    ),
    lead: L(
      'Danuri, South Korea’s first lunar mission, orbits the Moon on a low path over its poles; its live position is computed below.',
      'Danuri, première mission lunaire de la Corée du Sud, tourne autour de la Lune sur une orbite basse qui passe au-dessus des pôles ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live position of South Korea’s Danuri (KPLO) around the Moon: altitude, speed and distance from the Earth, and its long route there.',
      'Position en direct de la sonde sud-coréenne Danuri (KPLO) autour de la Lune : altitude, vitesse et distance à la Terre, et sa longue route.',
    ),
    intro: L(
      'Danuri, also called the Korea Pathfinder Lunar Orbiter (KPLO), was launched on 4 August 2022. Instead of heading straight for the Moon in a few days, it took a long, fuel-saving route: it first swung far beyond the Moon, where the Sun’s gravity bent its path, then fell back and slipped into lunar orbit in December 2022. Today it flies an elongated orbit over the poles, about 60 to 200 km above the ground. Its cameras map the surface to help choose future landing sites, and NASA’s ShadowCam on board photographs the inside of polar craters that are always in shadow, where water ice may hide. Its mission has been extended through 2027.',
      'Danuri, aussi appelée Korea Pathfinder Lunar Orbiter (KPLO), a été lancée le 4 août 2022. Plutôt que de filer vers la Lune en quelques jours, elle a pris une longue route économe en carburant : elle est d’abord partie bien au-delà de la Lune, où la gravité du Soleil a courbé sa trajectoire, puis elle est revenue se placer en orbite lunaire en décembre 2022. Elle suit aujourd’hui une orbite allongée au-dessus des pôles, entre environ 60 et 200 km du sol. Ses caméras cartographient la surface pour choisir de futurs sites d’atterrissage, et la caméra ShadowCam de la NASA photographie l’intérieur des cratères polaires toujours dans l’ombre, où de la glace d’eau pourrait se cacher. Sa mission est prolongée jusqu’en 2027.',
    ),
    faq: [
      {
        q: L(
          'Why did Danuri take months to reach the Moon?',
          'Pourquoi Danuri a-t-elle mis des mois à rejoindre la Lune ?',
        ),
        a: L(
          'Its long loop let the Sun’s gravity do part of the work, so it needed less fuel to slow down and be captured by the Moon.',
          'Sa longue boucle a laissé la gravité du Soleil faire une partie du travail : il lui fallait moins de carburant pour freiner et être capturée par la Lune.',
        ),
      },
      {
        q: L('How will Danuri’s mission end?', 'Comment la mission de Danuri finira-t-elle ?'),
        a: L(
          'Its operators plan to crash it on purpose into the Moon in early 2028, once its extended mission is over.',
          'Ses opérateurs prévoient de la faire s’écraser volontairement sur la Lune début 2028, une fois sa mission prolongée terminée.',
        ),
      },
    ],
    view: { view: 'moon', sel: 'danuri', follow: true, hideMissions: true },
    related: ['moon-orbiters', 'lro', 'chandrayaan-2'],
  },
  {
    id: 'artemis-p1',
    theme: 'moon',
    kind: 'spacecraft',
    target: 'artemis-p1',
    slug: L('where-is-artemis-p1', 'ou-est-artemis-p1'),
    question: L('Where is the ARTEMIS P1 probe?', 'Où est la sonde ARTEMIS P1 ?'),
    lead: L(
      'NASA’s ARTEMIS P1 probe orbits the Moon on a very stretched orbit, measuring the solar wind with its twin P2; its live position is computed below.',
      'La sonde ARTEMIS P1 de la NASA tourne autour de la Lune sur une orbite très allongée et mesure le vent solaire avec sa jumelle P2 ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live position of NASA’s ARTEMIS P1 around the Moon: altitude, speed and distance from the Earth, and its route through the Lagrange points.',
      'Position en direct de la sonde ARTEMIS P1 (NASA) autour de la Lune : altitude, vitesse et distance à la Terre, et son passage par les points de Lagrange.',
    ),
    intro: L(
      'ARTEMIS P1 began its life as one of the five THEMIS probes, launched on 17 February 2007 to study the Earth’s magnetic field and the northern and southern lights. Once that work was done, engineers gave it and a twin a second mission at the Moon. To get there, P1 became the first spacecraft to circle the Earth–Moon L1 and L2 points, places where the pulls of the Earth and the Moon balance so that a probe can hover beside the Moon with little fuel. It then settled into a long, stretched orbit around the Moon. There it measures the solar wind, the Earth’s magnetic tail and the Moon’s effect on them.',
      'ARTEMIS P1 a commencé sa vie comme l’une des cinq sondes THEMIS, lancées le 17 février 2007 pour étudier le champ magnétique terrestre et les aurores polaires. Ce travail accompli, les ingénieurs lui ont confié, ainsi qu’à une jumelle, une seconde mission à la Lune. Pour y parvenir, P1 est devenue le premier engin à tourner autour des points L1 et L2 du système Terre–Lune, des endroits où les attractions de la Terre et de la Lune s’équilibrent, si bien qu’une sonde peut s’y tenir près de la Lune avec peu de carburant. Elle s’est ensuite installée sur une longue orbite étirée autour de la Lune, d’où elle mesure le vent solaire, la queue magnétique de la Terre et l’effet de la Lune sur eux.',
    ),
    faq: [
      {
        q: L(
          'What are the Earth–Moon L1 and L2 points?',
          'Que sont les points L1 et L2 du système Terre–Lune ?',
        ),
        a: L(
          'Two places on the line through the Earth and the Moon, one on each side of the Moon, where a spacecraft keeps pace with the Moon around the Earth with little fuel.',
          'Deux endroits sur la ligne qui joint la Terre et la Lune, un de chaque côté de la Lune, où un engin suit la Lune autour de la Terre avec peu de carburant.',
        ),
      },
      {
        q: L('Why two probes instead of one?', 'Pourquoi deux sondes plutôt qu’une ?'),
        a: L(
          'Measuring at two places at once shows how the solar wind changes from one point to another, which a single probe cannot tell apart from a change in time.',
          'Mesurer en deux endroits à la fois montre comment le vent solaire varie d’un point à l’autre, ce qu’une seule sonde ne peut pas distinguer d’une variation dans le temps.',
        ),
      },
    ],
    view: { view: 'moon', sel: 'artemis-p1', follow: true, hideMissions: true },
    related: ['artemis-p2', 'moon-orbiters', 'moon-distance'],
  },
  {
    id: 'artemis-p2',
    theme: 'moon',
    kind: 'spacecraft',
    target: 'artemis-p2',
    slug: L('where-is-artemis-p2', 'ou-est-artemis-p2'),
    question: L('Where is the ARTEMIS P2 probe?', 'Où est la sonde ARTEMIS P2 ?'),
    lead: L(
      'NASA’s ARTEMIS P2 probe flies a very stretched orbit around the Moon, studying with its twin P1 how the solar wind flows past it; its live position is computed below.',
      'La sonde ARTEMIS P2 de la NASA suit une orbite très allongée autour de la Lune et étudie avec sa jumelle P1 comment le vent solaire la contourne ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live position of NASA’s ARTEMIS P2 around the Moon: altitude, speed and distance from the Earth, and the Moon’s wake in the solar wind.',
      'Position en direct de la sonde ARTEMIS P2 (NASA) autour de la Lune : altitude, vitesse et distance à la Terre, et le sillage de la Lune dans le vent solaire.',
    ),
    intro: L(
      'ARTEMIS P2 was launched on 17 February 2007 as one of the five THEMIS probes that studied the northern and southern lights from Earth orbit. With its twin P1, it was later sent to the Moon for a second mission. The Sun blows a constant stream of charged particles, the solar wind. The Moon has no global magnetic field to push it away, so the wind hits its surface on the day side and leaves an empty “wake” behind it, a bit like the calm water behind a rock in a river. Flying on long, stretched orbits, the two probes measure this wake, the solar wind and the Earth’s magnetic tail from two places at once.',
      'ARTEMIS P2 a été lancée le 17 février 2007 comme l’une des cinq sondes THEMIS qui étudiaient les aurores polaires depuis l’orbite terrestre. Avec sa jumelle P1, elle a ensuite été envoyée vers la Lune pour une seconde mission. Le Soleil souffle en permanence un flot de particules chargées, le vent solaire. La Lune n’a pas de champ magnétique global pour le repousser : le vent frappe sa surface du côté jour et laisse derrière elle un « sillage » vide, un peu comme l’eau calme derrière un rocher dans une rivière. Sur leurs longues orbites étirées, les deux sondes mesurent ce sillage, le vent solaire et la queue magnétique de la Terre en deux endroits à la fois.',
    ),
    faq: [
      {
        q: L(
          'Is ARTEMIS related to NASA’s Artemis programme?',
          'ARTEMIS a-t-elle un lien avec le programme Artemis de la NASA ?',
        ),
        a: L(
          'No: the probes’ name is an older acronym for their study of the Moon’s interaction with the Sun, chosen before the crewed Artemis programme was named.',
          'Non : le nom des sondes est un acronyme plus ancien, lié à l’étude de l’interaction entre la Lune et le Soleil, choisi avant que le programme habité Artemis soit baptisé.',
        ),
      },
      {
        q: L('What is the solar wind?', 'Qu’est-ce que le vent solaire ?'),
        a: L(
          'A stream of charged particles that the Sun blows in every direction; near the Earth it causes the northern and southern lights.',
          'Un flot de particules chargées que le Soleil souffle dans toutes les directions ; près de la Terre, il provoque les aurores polaires.',
        ),
      },
    ],
    view: { view: 'moon', sel: 'artemis-p2', follow: true, hideMissions: true },
    related: ['artemis-p1', 'moon-orbiters', 'sun'],
  },
  {
    id: 'capstone',
    theme: 'moon',
    kind: 'spacecraft',
    target: 'capstone',
    slug: L('where-is-capstone', 'ou-est-capstone'),
    question: L('Where is the CAPSTONE spacecraft?', 'Où est la sonde CAPSTONE ?'),
    lead: L(
      'CAPSTONE, a small test satellite, flies a stretched halo orbit around the Moon, but its public trajectory stops on 14 August 2026; its last published position is shown below.',
      'CAPSTONE, un petit satellite d’essai, suit une orbite de halo allongée autour de la Lune, mais sa trajectoire publique s’arrête le 14 août 2026 ; sa dernière position publiée est affichée ci-dessous.',
    ),
    description: L(
      'The last published position of CAPSTONE around the Moon, its near-rectilinear halo orbit, and why its live position is no longer public.',
      'La dernière position publiée de CAPSTONE autour de la Lune, son orbite de halo quasi rectiligne, et pourquoi sa position n’est plus publique.',
    ),
    intro: L(
      'CAPSTONE, a satellite the size of a microwave oven, was launched on 28 June 2022 to test the near-rectilinear halo orbit planned for NASA’s Gateway lunar station. This stretched orbit passes close over one pole of the Moon and far out over the other, takes about six and a half days, and always stays in view of the Earth, so radio contact is never cut. CAPSTONE showed how to stay in it with little fuel, and tested a way for spacecraft to locate themselves by exchanging signals with LRO. NASA declared its mission complete in July 2026; its builder, Advanced Space, still flies it, but JPL’s public trajectory stops on 14 August 2026, so this page shows its last published position.',
      'CAPSTONE, un satellite de la taille d’un four à micro-ondes, a été lancé le 28 juin 2022 pour tester l’orbite de halo quasi rectiligne prévue pour la station lunaire Gateway de la NASA. Cette orbite allongée passe près d’un pôle de la Lune et loin au-dessus de l’autre, dure environ six jours et demi et reste toujours en vue de la Terre : le contact radio n’est jamais coupé. CAPSTONE a montré comment s’y maintenir avec peu de carburant et testé une façon de se localiser en échangeant des signaux avec LRO. La NASA a déclaré sa mission achevée en juillet 2026 ; son constructeur, Advanced Space, l’exploite toujours, mais la trajectoire publique du JPL s’arrête le 14 août 2026 : cette page montre donc sa dernière position publiée.',
    ),
    faq: [
      {
        q: L(
          'Why is CAPSTONE’s live position not shown?',
          'Pourquoi la position en direct de CAPSTONE n’est-elle pas affichée ?',
        ),
        a: L(
          'Perigee computes positions from the trajectories JPL Horizons publishes. Since NASA’s mission ended, no new trajectory has been published after 14 August 2026, so only the last published one can be shown.',
          'Périgée calcule les positions à partir des trajectoires publiées par JPL Horizons. Depuis la fin de la mission de la NASA, aucune trajectoire n’a été publiée après le 14 août 2026 : seule la dernière publiée peut être montrée.',
        ),
      },
      {
        q: L('Is CAPSTONE still working?', 'CAPSTONE fonctionne-t-il encore ?'),
        a: L(
          'Yes: after NASA’s mission ended, Advanced Space kept flying it commercially, and it is still tracked in its orbit around the Moon. The company has also announced a follow-on mission, CAPSTONE 02, with two new spacecraft planned for launch in 2027.',
          'Oui : après la fin de la mission de la NASA, Advanced Space a continué à l’exploiter commercialement, et il est toujours suivi sur son orbite autour de la Lune. L’entreprise a aussi annoncé une mission de suite, CAPSTONE 02, avec deux nouveaux engins dont le lancement est prévu en 2027.',
        ),
      },
    ],
    view: { view: 'moon', sel: 'capstone', follow: true, hideMissions: true },
    related: ['moon-orbiters', 'lro', 'artemis-p1'],
  },
];

export const MARS_ORBITER_TOPICS: readonly Topic[] = [
  {
    id: 'mars-odyssey',
    theme: 'mars',
    kind: 'spacecraft',
    target: 'mars-odyssey',
    slug: L('where-is-mars-odyssey', 'ou-est-mars-odyssey'),
    question: L('Where is the Mars Odyssey spacecraft?', 'Où est la sonde Mars Odyssey ?'),
    lead: L(
      'NASA’s 2001 Mars Odyssey still circles Mars over its poles, silent since its mission ended in December 2026 after a record 25 years; its predicted position is computed below.',
      'La sonde 2001 Mars Odyssey de la NASA survole toujours les pôles de Mars, silencieuse depuis la fin de sa mission en décembre 2026, après 25 ans, un record ; sa position prévue est calculée ci-dessous.',
    ),
    description: L(
      'Where NASA’s Mars Odyssey is around Mars after its mission ended in December 2026: altitude, speed, and the ice it found under the surface.',
      'Où est la sonde Mars Odyssey (NASA) autour de Mars depuis la fin de sa mission en décembre 2026 : altitude, vitesse, et la glace trouvée sous la surface.',
    ),
    intro: L(
      '2001 Mars Odyssey was launched on 7 April 2001 and entered orbit around Mars on 24 October 2001, and worked there for 25 years, longer than any other spacecraft at another planet. It flies about 400 km above the ground on a near-circular orbit over the poles, going round in about two hours. Its instruments mapped the chemical elements and minerals of the surface and found large amounts of ice hidden just below the ground at high latitudes, one of the key discoveries of NASA’s “follow the water” strategy. Odyssey also watched clouds, fog and frost, and relayed the data of rovers to the Earth. In November 2026 a second of its reaction wheels, which kept it pointed, broke down; it had to use its thrusters instead, and they emptied its tanks. NASA ended the mission on 7 December 2026, after more than 110,000 orbits.',
      '2001 Mars Odyssey a été lancée le 7 avril 2001 et s’est placée en orbite autour de Mars le 24 octobre 2001, où elle a travaillé 25 ans, plus longtemps que tout autre engin autour d’une autre planète. Elle vole à environ 400 km du sol sur une orbite presque circulaire qui passe au-dessus des pôles, dont elle fait le tour en deux heures environ. Ses instruments ont cartographié les éléments chimiques et les minéraux de la surface et découvert de grandes quantités de glace cachées juste sous le sol aux hautes latitudes, l’une des grandes découvertes de la stratégie « suivre l’eau » de la NASA. Odyssey a aussi observé les nuages, le brouillard et le givre, et relayé vers la Terre les données des rovers. En novembre 2026, une deuxième des roues à réaction qui l’orientaient est tombée en panne ; elle a dû se servir de ses propulseurs, qui ont vidé ses réservoirs. La NASA a mis fin à la mission le 7 décembre 2026, après plus de 110 000 orbites.',
    ),
    faq: [
      {
        q: L(
          'How can an orbiter find ice under the ground?',
          'Comment un orbiteur peut-il trouver de la glace sous le sol ?',
        ),
        a: L(
          'Some of its instruments count particles and radiation coming up from the soil; their numbers change where the ground holds hydrogen, the main ingredient of water ice.',
          'Certains de ses instruments comptent les particules et le rayonnement qui remontent du sol ; leur nombre change là où le sol contient de l’hydrogène, principal ingrédient de la glace d’eau.',
        ),
      },
      {
        q: L('Where does the name Odyssey come from?', 'D’où vient le nom Odyssey ?'),
        a: L(
          'It honours the film and novel “2001: A Space Odyssey”, since the spacecraft left for Mars in 2001.',
          'Il rend hommage au film et au roman « 2001 : l’Odyssée de l’espace », puisque la sonde est partie vers Mars en 2001.',
        ),
      },
    ],
    view: { view: 'mars', sel: 'mars-odyssey', follow: true, hideMissions: true },
    related: ['mars-orbiters', 'mro', 'mars-express'],
  },
  {
    id: 'mars-express',
    theme: 'mars',
    kind: 'spacecraft',
    target: 'mars-express',
    slug: L('where-is-mars-express', 'ou-est-mars-express'),
    question: L('Where is ESA’s Mars Express?', 'Où est la sonde Mars Express de l’ESA ?'),
    lead: L(
      'Mars Express, ESA’s first mission to another planet, has orbited Mars since 2003 on an elongated path over its poles; its live position is computed below.',
      'Mars Express, première mission de l’ESA vers une autre planète, tourne autour de Mars depuis 2003 sur une orbite allongée qui passe au-dessus des pôles ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live position of ESA’s Mars Express around Mars: altitude, speed and distance from the Earth, and what it studies from orbit.',
      'Position en direct de la sonde Mars Express de l’ESA autour de Mars : altitude, vitesse et distance à la Terre, et ce qu’elle étudie depuis l’orbite.',
    ),
    intro: L(
      'Mars Express was launched on 2 June 2003 and reached Mars on 25 December 2003. Unlike orbiters that keep a constant height, it flies an elongated orbit: it dips to about 300 km above the ground, then swings out to about 10,000 km, going round in about seven and a half hours. Close passes give sharp images; the far part of the orbit offers wide views and lets it fly near Mars’s small moon Phobos. Its camera makes 3D views of the landscape, its radar probes beneath the surface and its spectrometers analyse the air and the minerals, to trace the history of water on Mars. ESA extended the mission again in June 2026.',
      'Mars Express a été lancée le 2 juin 2003 et a atteint Mars le 25 décembre 2003. Contrairement aux orbiteurs qui gardent une altitude constante, elle suit une orbite allongée : elle descend à environ 300 km du sol, puis s’éloigne jusqu’à environ 10 000 km, et en fait le tour en sept heures et demie environ. Les passages rapprochés donnent des images nettes ; la partie lointaine de l’orbite offre des vues larges et lui permet de frôler Phobos, la petite lune de Mars. Sa caméra livre des vues en relief, son radar sonde le sous-sol et ses spectromètres analysent l’air et les minéraux, pour retracer l’histoire de l’eau sur Mars. L’ESA a de nouveau prolongé la mission en juin 2026.',
    ),
    faq: [
      {
        q: L('Did Mars Express carry a lander?', 'Mars Express emportait-elle un atterrisseur ?'),
        a: L(
          'Yes, the British lander Beagle 2, which went silent after its descent in December 2003; images from NASA’s MRO found it on the surface in 2015, partly unfolded.',
          'Oui, l’atterrisseur britannique Beagle 2, resté muet après sa descente en décembre 2003 ; des images de la sonde MRO de la NASA l’ont retrouvé à la surface en 2015, partiellement déployé.',
        ),
      },
      {
        q: L('Why is its orbit so elongated?', 'Pourquoi son orbite est-elle si allongée ?'),
        a: L(
          'It mixes close, detailed views with distant, wide ones, and lets the spacecraft study the planet, its atmosphere and its moon Phobos from very different heights.',
          'Elle combine des vues proches et détaillées avec des vues lointaines et larges, et permet d’étudier la planète, son atmosphère et sa lune Phobos depuis des altitudes très différentes.',
        ),
      },
    ],
    view: { view: 'mars', sel: 'mars-express', follow: true, hideMissions: true },
    related: ['mars-orbiters', 'exomars-tgo', 'mars-odyssey'],
  },
  {
    id: 'mro',
    theme: 'mars',
    kind: 'spacecraft',
    target: 'mro',
    slug: L('where-is-mro', 'ou-est-mro'),
    question: L(
      'Where is the Mars Reconnaissance Orbiter (MRO)?',
      'Où est le Mars Reconnaissance Orbiter (MRO) ?',
    ),
    lead: L(
      'NASA’s Mars Reconnaissance Orbiter circles Mars in a low orbit over its poles, photographing the surface and relaying the rovers’ data; its live position is computed below.',
      'Le Mars Reconnaissance Orbiter de la NASA tourne autour de Mars sur une orbite basse qui passe au-dessus des pôles, photographie la surface et relaie les données des rovers ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live position of NASA’s Mars Reconnaissance Orbiter around Mars: altitude, speed and distance from the Earth, and its HiRISE camera.',
      'Position en direct du Mars Reconnaissance Orbiter de la NASA autour de Mars : altitude, vitesse et distance à la Terre, et sa caméra HiRISE.',
    ),
    intro: L(
      'The Mars Reconnaissance Orbiter, or MRO, was launched on 12 August 2005 and entered orbit around Mars on 10 March 2006. Arriving on a huge, stretched orbit, it then dipped again and again into the top of the thin Martian air, using the drag to slow down without fuel until its orbit became low and round: this is called aerobraking. It now circles Mars about 250 to 300 km up, over the poles, in under two hours. Its HiRISE camera, the most powerful ever sent to another planet, can spot an object the size of a kitchen table. MRO maps minerals formed in water, probes underground ice and passes on the data of Curiosity and Perseverance.',
      'Le Mars Reconnaissance Orbiter, ou MRO, a été lancé le 12 août 2005 et s’est placé en orbite autour de Mars le 10 mars 2006. Arrivé sur une orbite immense et allongée, il a plongé à maintes reprises dans le haut de la mince atmosphère martienne, dont le frottement l’a freiné sans carburant jusqu’à ce que son orbite devienne basse et circulaire : c’est l’aérofreinage. Il tourne désormais à environ 250 à 300 km d’altitude, au-dessus des pôles, en moins de deux heures. Sa caméra HiRISE, la plus puissante jamais envoyée vers une autre planète, distingue un objet de la taille d’une table de cuisine. MRO cartographie les minéraux formés dans l’eau, sonde la glace du sous-sol et relaie les données de Curiosity et Perseverance.',
    ),
    faq: [
      {
        q: L('Can MRO see the rovers on Mars?', 'MRO peut-il voir les rovers sur Mars ?'),
        a: L(
          'Yes: HiRISE has photographed Curiosity and Perseverance on the ground, and even caught Curiosity hanging under its parachute during its landing in 2012.',
          'Oui : HiRISE a photographié Curiosity et Perseverance au sol, et a même saisi Curiosity suspendu sous son parachute pendant son atterrissage en 2012.',
        ),
      },
      {
        q: L('How long can MRO keep working?', 'Combien de temps MRO peut-il encore fonctionner ?'),
        a: L(
          'NASA reports enough fuel to last into the 2030s, although some of its instruments have aged or been switched off.',
          'La NASA estime qu’il a assez de carburant pour durer jusque dans les années 2030, même si certains instruments ont vieilli ou ont été éteints.',
        ),
      },
    ],
    view: { view: 'mars', sel: 'mro', follow: true, hideMissions: true },
    related: ['mars-orbiters', 'perseverance', 'curiosity'],
  },
  {
    id: 'exomars-tgo',
    theme: 'mars',
    kind: 'spacecraft',
    target: 'exomars-tgo',
    slug: L('where-is-exomars-tgo', 'ou-est-exomars-tgo'),
    question: L('Where is the ExoMars Trace Gas Orbiter?', 'Où est l’orbiteur ExoMars Trace Gas Orbiter ?'),
    lead: L(
      'ESA’s ExoMars Trace Gas Orbiter circles Mars about 400 km up, sniffing its atmosphere for rare gases such as methane; its live position is computed below.',
      'L’orbiteur ExoMars Trace Gas Orbiter de l’ESA tourne autour de Mars à environ 400 km d’altitude et analyse son atmosphère à la recherche de gaz rares comme le méthane ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live position of ESA’s ExoMars Trace Gas Orbiter around Mars: altitude, speed and distance from the Earth, and its hunt for methane.',
      'Position en direct de l’orbiteur ExoMars TGO de l’ESA autour de Mars : altitude, vitesse et distance à la Terre, et sa traque du méthane.',
    ),
    intro: L(
      'The Trace Gas Orbiter, the first part of the European ExoMars programme, was launched on 14 March 2016 and entered orbit around Mars on 19 October 2016. A “trace gas” is one present in tiny amounts. Methane is the most famous: on Earth, most of it comes from living things, so finding it on Mars would raise big questions, although geology can make it too. Since 2018, TGO has measured the Martian air with great precision. In its first ten years it confirmed no methane, despite earlier reports from other missions, but it found hydrogen chloride in the atmosphere for the first time. It also maps buried ice and relays data from the rovers.',
      'Le Trace Gas Orbiter, premier volet du programme européen ExoMars, a été lancé le 14 mars 2016 et s’est placé en orbite autour de Mars le 19 octobre 2016. Un « gaz à l’état de traces » n’est présent qu’en quantité infime. Le méthane est le plus célèbre : sur Terre, il vient surtout des êtres vivants, si bien qu’en trouver sur Mars soulèverait de grandes questions, même si la géologie peut aussi en produire. Depuis 2018, TGO mesure l’air martien avec une grande précision. En dix ans, il n’a confirmé aucune trace de méthane, malgré des signalements antérieurs d’autres missions, mais il a détecté pour la première fois du chlorure d’hydrogène dans l’atmosphère. Il cartographie aussi la glace enfouie et relaie les données des rovers.',
    ),
    faq: [
      {
        q: L('Is there methane on Mars?', 'Y a-t-il du méthane sur Mars ?'),
        a: L(
          'It is still debated: NASA’s Curiosity rover has measured small amounts near the ground, while TGO has not confirmed any higher in the atmosphere, and scientists are still working out why.',
          'La question reste ouverte : le rover Curiosity de la NASA en a mesuré de petites quantités près du sol, alors que TGO n’en a pas confirmé plus haut dans l’atmosphère, et les scientifiques cherchent encore pourquoi.',
        ),
      },
      {
        q: L(
          'What happened to the lander launched with TGO?',
          'Qu’est devenu l’atterrisseur lancé avec TGO ?',
        ),
        a: L(
          'The test lander Schiaparelli crashed during its descent in October 2016; TGO itself reached orbit safely.',
          'L’atterrisseur d’essai Schiaparelli s’est écrasé pendant sa descente en octobre 2016 ; TGO a, lui, rejoint son orbite sans encombre.',
        ),
      },
    ],
    view: { view: 'mars', sel: 'exomars-tgo', follow: true, hideMissions: true },
    related: ['mars-orbiters', 'mars-express', 'curiosity'],
  },
  {
    id: 'emm-hope',
    theme: 'mars',
    kind: 'spacecraft',
    target: 'emm-hope',
    slug: L('where-is-hope-mars', 'ou-est-hope-mars'),
    question: L('Where is the Hope Mars probe?', 'Où est la sonde martienne Hope ?'),
    lead: L(
      'The United Arab Emirates’ Hope probe orbits Mars far from the ground on a high orbit, watching the weather of the whole planet; its live position is computed below.',
      'La sonde Hope des Émirats arabes unis tourne autour de Mars sur une orbite haute, loin du sol, et observe la météo de toute la planète ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live position of the Emirates’ Hope probe around Mars: altitude, speed and distance from the Earth, and how it watches Martian weather.',
      'Position en direct de la sonde émiratie Hope autour de Mars : altitude, vitesse et distance à la Terre, et comment elle suit la météo martienne.',
    ),
    intro: L(
      'Hope, or Al-Amal in Arabic, is the first mission of the Arab world to another planet. It was launched on 19 July 2020 and entered orbit around Mars on 9 February 2021. Most orbiters fly low and see a narrow strip of ground at a time; Hope stays between about 20,000 and 43,000 km above Mars and takes some 55 hours to go round. From that height it sees a whole side of the planet at once, at every time of day, which lets it build the first complete picture of Martian weather through the day and the seasons: dust storms, temperatures and the gases escaping into space. Its mission has been extended to 2028.',
      'Hope, ou Al-Amal en arabe, est la première mission du monde arabe vers une autre planète. Elle a été lancée le 19 juillet 2020 et s’est placée en orbite autour de Mars le 9 février 2021. La plupart des orbiteurs volent bas et ne voient qu’une étroite bande de sol à la fois ; Hope reste entre environ 20 000 et 43 000 km au-dessus de Mars et met quelque 55 heures à en faire le tour. De si haut, elle voit toute une face de la planète d’un coup, à toutes les heures de la journée, ce qui lui permet de dresser le premier portrait complet de la météo martienne au fil des jours et des saisons : tempêtes de poussière, températures et gaz qui s’échappent dans l’espace. Sa mission est prolongée jusqu’en 2028.',
    ),
    faq: [
      {
        q: L('Why does Hope orbit so high?', 'Pourquoi Hope tourne-t-elle si haut ?'),
        a: L(
          'From far away it sees a whole hemisphere at once, like a weather satellite around the Earth, instead of a narrow strip below it.',
          'De loin, elle voit tout un hémisphère d’un coup, comme un satellite météo autour de la Terre, plutôt qu’une étroite bande sous elle.',
        ),
      },
      {
        q: L('Has Hope visited Mars’s moons?', 'Hope a-t-elle visité les lunes de Mars ?'),
        a: L(
          'In 2023 its orbit was adjusted so that it could fly past Deimos, the smaller and more distant of Mars’s two moons, and photograph it up close.',
          'En 2023, son orbite a été ajustée pour qu’elle survole Deimos, la plus petite et la plus lointaine des deux lunes de Mars, et la photographie de près.',
        ),
      },
    ],
    view: { view: 'mars', sel: 'emm-hope', follow: true, hideMissions: true },
    related: ['mars-orbiters', 'maven', 'mars-distance'],
  },
  {
    id: 'maven',
    theme: 'mars',
    kind: 'spacecraft',
    target: 'maven',
    slug: L('where-is-maven', 'ou-est-maven'),
    question: L('Where is NASA’s MAVEN spacecraft?', 'Où est la sonde MAVEN de la NASA ?'),
    lead: L(
      'NASA’s MAVEN orbiter fell silent around Mars on 6 December 2025 and its mission was declared over; its last published position is shown below.',
      'L’orbiteur MAVEN de la NASA s’est tu autour de Mars le 6 décembre 2025 et sa mission a été déclarée terminée ; sa dernière position publiée est affichée ci-dessous.',
    ),
    description: L(
      'The last published position of NASA’s MAVEN around Mars, why contact was lost, and how it showed Mars losing its air to space.',
      'La dernière position publiée de la sonde MAVEN de la NASA autour de Mars, la perte du contact, et comment elle a montré Mars perdre son air.',
    ),
    intro: L(
      'MAVEN was launched on 18 November 2013 and reached Mars in September 2014. It was the first mission devoted to the top of the Martian atmosphere. It measured how sunlight and the solar wind strip gas from the upper air into space, which helps explain how Mars lost the thick atmosphere it once had and turned from a world where water may have flowed into a cold desert. It also relayed data from the rovers. On 6 December 2025, after passing behind Mars, it stopped answering: it was found tumbling, with drained batteries, and NASA declared the mission over on 3 June 2026. JPL’s published trajectory ends on 1 March 2026, so this page shows its last published position.',
      'MAVEN a été lancée le 18 novembre 2013 et a atteint Mars en septembre 2014. C’était la première mission consacrée au sommet de l’atmosphère martienne. Elle mesurait comment la lumière du Soleil et le vent solaire arrachent des gaz à la haute atmosphère, ce qui aide à comprendre comment Mars a perdu son épaisse atmosphère d’autrefois et est passée d’un monde où l’eau a pu couler à un désert froid. Elle relayait aussi les données des rovers. Le 6 décembre 2025, après être passée derrière Mars, elle a cessé de répondre : on l’a retrouvée en rotation incontrôlée, batteries épuisées, et la NASA a déclaré la mission terminée le 3 juin 2026. La trajectoire publiée par le JPL s’arrête le 1er mars 2026 : cette page montre donc sa dernière position publiée.',
    ),
    faq: [
      {
        q: L('Is MAVEN still orbiting Mars?', 'MAVEN tourne-t-elle encore autour de Mars ?'),
        a: L(
          'Almost certainly, but no one tracks it any more, so its exact orbit today is unknown; the position shown is the last one JPL published.',
          'Très probablement, mais plus personne ne la suit : son orbite exacte est aujourd’hui inconnue, et la position affichée est la dernière publiée par le JPL.',
        ),
      },
      {
        q: L('Why could MAVEN not be saved?', 'Pourquoi MAVEN n’a-t-elle pas pu être sauvée ?'),
        a: L(
          'It was found tumbling out of control with its batteries drained, and a review board judged in February 2026 that it could not be recovered.',
          'Elle a été retrouvée en rotation incontrôlée, batteries épuisées, et un comité d’examen a jugé en février 2026 qu’elle était irrécupérable.',
        ),
      },
    ],
    view: { view: 'mars', sel: 'maven', follow: true, hideMissions: true },
    related: ['mars-orbiters', 'emm-hope', 'mro'],
  },
];
