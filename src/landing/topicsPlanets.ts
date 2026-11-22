/** Guide pages of the planets (but the Earth and Mars) and of the dwarf planets and candidates (but Pluto). */
import type { Topic } from './topics';

const L = (en: string, fr: string): { en: string; fr: string } => ({ en, fr });

export const PLANET_TOPICS: readonly Topic[] = [
  {
    id: 'mercury',
    theme: 'solar',
    kind: 'planet',
    target: 'mercury',
    slug: L('where-is-mercury', 'ou-est-mercure'),
    question: L('Where is Mercury now?', 'Où est Mercure ?'),
    lead: L(
      'Mercury, the smallest planet and the closest to the Sun, goes around it in 88 days; its live distance is computed below.',
      'Mercure, la plus petite planète et la plus proche du Soleil, en fait le tour en 88 jours ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Mercury from the Sun and the Earth, and why a day on Mercury lasts longer than its year.',
      'Distance en direct de Mercure au Soleil et à la Terre, et pourquoi une journée sur Mercure dure plus longtemps que son année.',
    ),
    intro: L(
      'Mercury is only a little larger than our Moon, about 4,880 km across, and has almost no atmosphere to hold heat. Its rotation is locked to its orbit in a 3 to 2 rhythm, called a resonance: it spins on itself three times while going around the Sun twice. As a result, from one sunrise to the next takes 176 Earth days, two of its years. During that long day the ground heats to about 430 °C, then cools to about −180 °C during the long night. Yet NASA’s MESSENGER, which orbited Mercury from 2011 to 2015, confirmed ice at the bottom of polar craters that sunlight never reaches. The European-Japanese BepiColombo mission was built to study it from orbit in turn.',
      'Mercure est à peine plus grande que notre Lune, environ 4 880 km de diamètre, et n’a presque pas d’atmosphère pour garder la chaleur. Sa rotation est liée à son orbite selon un rythme de 3 pour 2, qu’on appelle une résonance : elle tourne trois fois sur elle-même pendant qu’elle fait deux fois le tour du Soleil. Résultat : d’un lever de Soleil au suivant, il s’écoule 176 jours terrestres, soit deux de ses années. Pendant ce long jour, le sol chauffe jusqu’à 430 °C environ, puis se refroidit vers −180 °C pendant la longue nuit. Pourtant, la sonde MESSENGER de la NASA, en orbite autour de Mercure de 2011 à 2015, a confirmé la présence de glace au fond de cratères polaires que la lumière du Soleil n’atteint jamais. La mission européenne et japonaise BepiColombo a été conçue pour l’étudier à son tour depuis son orbite.',
    ),
    faq: [
      {
        q: L('Can I see Mercury with the naked eye?', 'Peut-on voir Mercure à l’œil nu ?'),
        a: L(
          'Yes, but it is never far from the Sun in the sky: look low on the horizon just after sunset or just before sunrise, around the dates when it is farthest from the Sun.',
          'Oui, mais elle ne s’éloigne jamais beaucoup du Soleil dans le ciel : il faut la chercher bas sur l’horizon juste après le coucher ou juste avant le lever du Soleil, autour des dates où elle s’en écarte le plus.',
        ),
      },
      {
        q: L('Is Mercury the hottest planet?', 'Mercure est-elle la planète la plus chaude ?'),
        a: L(
          'No: Venus is hotter, about 465 °C day and night, because its thick atmosphere traps the heat, while Mercury’s night side freezes.',
          'Non : Vénus est plus chaude, environ 465 °C de jour comme de nuit, car son épaisse atmosphère retient la chaleur, alors que la face nocturne de Mercure gèle.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'mercury', follow: true, hideMissions: true },
    related: ['bepicolombo', 'venus', 'planets'],
  },
  {
    id: 'venus',
    theme: 'solar',
    kind: 'planet',
    target: 'venus',
    slug: L('where-is-venus', 'ou-est-venus'),
    question: L('Where is Venus now?', 'Où est Vénus ?'),
    lead: L(
      'Venus, the second planet from the Sun and the one that comes closest to the Earth, goes around the Sun in 225 days; its live distance is computed below.',
      'Vénus, la deuxième planète à partir du Soleil et celle qui s’approche le plus de la Terre, fait le tour du Soleil en 225 jours ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Venus from the Sun and the Earth, and how a runaway greenhouse effect made it the hottest planet.',
      'Distance en direct de Vénus au Soleil et à la Terre, et comment un effet de serre emballé en a fait la planète la plus chaude.',
    ),
    intro: L(
      'Venus is almost the Earth’s twin in size, but it is a very different world. Its atmosphere, made mostly of carbon dioxide, presses on the ground about 90 times harder than ours, and it traps the Sun’s heat so well that the surface stays at about 465 °C, hot enough to melt lead. This is a runaway greenhouse effect: the hotter it got, the more gas was released, and the more heat was trapped. Thick clouds of sulfuric acid hide the ground, so NASA’s Magellan mapped it with radar in the early 1990s, revealing volcanoes and lava plains. Venus also spins very slowly, and backwards: one turn takes 243 Earth days, longer than its year.',
      'Vénus est presque la jumelle de la Terre par la taille, mais c’est un monde très différent. Son atmosphère, faite surtout de dioxyde de carbone, pèse sur le sol environ 90 fois plus fort que la nôtre, et elle retient si bien la chaleur du Soleil que la surface reste à environ 465 °C, de quoi faire fondre du plomb. C’est un effet de serre emballé : plus il faisait chaud, plus des gaz étaient libérés, et plus la chaleur était piégée. D’épais nuages d’acide sulfurique cachent le sol : la sonde Magellan de la NASA l’a donc cartographié au radar au début des années 1990, révélant volcans et plaines de lave. Vénus tourne aussi très lentement, et à l’envers : un tour prend 243 jours terrestres, plus que son année.',
    ),
    faq: [
      {
        q: L('Why is Venus so bright in the sky?', 'Pourquoi Vénus brille-t-elle autant dans le ciel ?'),
        a: L(
          'Its white clouds reflect most of the sunlight, and it comes closer to us than any other planet; after the Sun and the Moon, it is the brightest object in the sky, the “morning star” or “evening star”.',
          'Ses nuages blancs renvoient l’essentiel de la lumière du Soleil, et elle s’approche de nous plus que toute autre planète ; après le Soleil et la Lune, c’est l’astre le plus brillant du ciel, l’« étoile du berger ».',
        ),
      },
      {
        q: L('Has a spacecraft landed on Venus?', 'Une sonde s’est-elle posée sur Vénus ?'),
        a: L(
          'Yes: the Soviet Venera landers sent back the first pictures from its surface, but the heat and pressure destroyed each of them within about two hours.',
          'Oui : les atterrisseurs soviétiques Venera ont envoyé les premières images de sa surface, mais la chaleur et la pression ont eu raison de chacun d’eux en deux heures environ.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'venus', follow: true, hideMissions: true },
    related: ['mercury', 'planets-tonight', 'planets'],
  },
  {
    id: 'jupiter',
    theme: 'solar',
    kind: 'planet',
    target: 'jupiter',
    slug: L('where-is-jupiter', 'ou-est-jupiter'),
    question: L('Where is Jupiter now?', 'Où est Jupiter ?'),
    lead: L(
      'Jupiter, the largest planet, goes around the Sun in about 12 years, five times farther out than the Earth; its live distance is computed below.',
      'Jupiter, la plus grosse planète, fait le tour du Soleil en 12 ans environ, cinq fois plus loin que la Terre ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Jupiter from the Sun and the Earth, and how the giant planet’s gravity shapes the whole solar system.',
      'Distance en direct de Jupiter au Soleil et à la Terre, et comment la gravité de la planète géante façonne tout le système solaire.',
    ),
    intro: L(
      'Jupiter is a giant ball of hydrogen and helium with no solid surface, more than twice as massive as all the other planets together. Its colourful bands are clouds pulled into stripes by its fast spin, a day of under ten hours, and its Great Red Spot is a storm larger than the Earth. Such a mass makes Jupiter the solar system’s great sculptor: its gravity kept the asteroid belt from forming a planet, holds the Trojan asteroids in its orbit, and throws comets onto new paths. In 1610 Galileo discovered its four large moons, Io, Europa, Ganymede and Callisto, the first proof that not everything turns around the Earth. NASA’s Juno has been studying Jupiter from orbit since 2016.',
      'Jupiter est une boule géante d’hydrogène et d’hélium sans surface solide, plus de deux fois plus massive que toutes les autres planètes réunies. Ses bandes colorées sont des nuages étirés en rayures par sa rotation rapide, un jour de moins de dix heures, et sa Grande Tache rouge est une tempête plus grande que la Terre. Une telle masse fait de Jupiter la grande sculptrice du système solaire : sa gravité a empêché la ceinture d’astéroïdes de former une planète, retient les astéroïdes troyens sur son orbite et dévie les comètes sur de nouvelles trajectoires. En 1610, Galilée découvrit ses quatre grandes lunes, Io, Europe, Ganymède et Callisto, première preuve que tout ne tourne pas autour de la Terre. La sonde Juno de la NASA étudie Jupiter depuis son orbite depuis 2016.',
    ),
    faq: [
      {
        q: L('Can I see Jupiter from the Earth?', 'Peut-on voir Jupiter depuis la Terre ?'),
        a: L(
          'Yes, easily: it shines like a very bright star for months each year, and binoculars held steady show its four large moons as tiny dots in a line.',
          'Oui, facilement : elle brille comme une étoile très brillante pendant des mois chaque année, et des jumelles bien tenues montrent ses quatre grandes lunes, de petits points alignés.',
        ),
      },
      {
        q: L('Could a spacecraft land on Jupiter?', 'Une sonde pourrait-elle se poser sur Jupiter ?'),
        a: L(
          'No: there is no ground. Going down, the gas just gets denser and hotter until it crushes any probe, as happened to the Galileo probe in 1995.',
          'Non : il n’y a pas de sol. En descendant, le gaz devient simplement plus dense et plus chaud jusqu’à écraser toute sonde, comme la sonde de Galileo en 1995.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'jupiter', follow: true, hideMissions: true },
    related: ['juno', 'europa', 'io'],
  },
  {
    id: 'saturn',
    theme: 'solar',
    kind: 'planet',
    target: 'saturn',
    slug: L('where-is-saturn', 'ou-est-saturne'),
    question: L('Where is Saturn now?', 'Où est Saturne ?'),
    lead: L(
      'Saturn, the ringed giant, goes around the Sun in about 29 years, nearly ten times farther out than the Earth; its live distance is computed below.',
      'Saturne, la géante aux anneaux, fait le tour du Soleil en 29 ans environ, près de dix fois plus loin que la Terre ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Saturn from the Sun and the Earth, and what its famous rings are really made of.',
      'Distance en direct de Saturne au Soleil et à la Terre, et de quoi sont vraiment faits ses célèbres anneaux.',
    ),
    intro: L(
      'Saturn’s rings look like a solid disc, but they are made of countless pieces of water ice, from grains of dust to blocks the size of a house, each going around the planet on its own orbit like a tiny moon. They stretch from about 74,000 to 140,000 km from Saturn’s centre, yet most of them are less than a kilometre thick. Why rings and not a moon? So close to the planet, Saturn’s pull is stronger on the near side of a clump than on its far side, and this tide keeps the pieces from gathering together. Saturn itself is a gas giant so light for its size that it is less dense than water. NASA’s Cassini studied it from 2004 to 2017.',
      'Les anneaux de Saturne ressemblent à un disque solide, mais ils sont faits d’innombrables morceaux de glace d’eau, du grain de poussière au bloc gros comme une maison, qui tournent chacun autour de la planète sur sa propre orbite, comme une minuscule lune. Ils s’étendent d’environ 74 000 à 140 000 km du centre de Saturne, mais la plupart font moins d’un kilomètre d’épaisseur. Pourquoi des anneaux et pas une lune ? Si près de la planète, l’attraction de Saturne est plus forte sur le côté proche d’un amas que sur son côté éloigné, et cette marée empêche les morceaux de se rassembler. Saturne elle-même est une géante gazeuse si légère pour sa taille qu’elle est moins dense que l’eau. La sonde Cassini de la NASA l’a étudiée de 2004 à 2017.',
    ),
    faq: [
      {
        q: L(
          'Can I see Saturn’s rings with a telescope?',
          'Peut-on voir les anneaux de Saturne au télescope ?',
        ),
        a: L(
          'Yes: even a small telescope shows them. About every 15 years they are seen edge-on from the Earth and almost vanish for a while.',
          'Oui : même une petite lunette les montre. Environ tous les 15 ans, on les voit par la tranche depuis la Terre et ils disparaissent presque pendant un temps.',
        ),
      },
      {
        q: L('What happened to the Cassini probe?', 'Qu’est devenue la sonde Cassini ?'),
        a: L(
          'Low on fuel, it was steered into Saturn’s atmosphere in September 2017, so that it could never crash on and contaminate the moons Titan or Enceladus, which might host life.',
          'À court de carburant, elle a été dirigée dans l’atmosphère de Saturne en septembre 2017, pour qu’elle ne puisse jamais s’écraser sur Titan ou Encelade et les contaminer, deux lunes qui pourraient abriter la vie.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'saturn', follow: true, hideMissions: true },
    related: ['titan', 'enceladus', 'planets'],
  },
  {
    id: 'uranus',
    theme: 'solar',
    kind: 'planet',
    target: 'uranus',
    slug: L('where-is-uranus', 'ou-est-uranus'),
    question: L('Where is Uranus now?', 'Où est Uranus ?'),
    lead: L(
      'Uranus, the ice giant that spins on its side, goes around the Sun in 84 years; its live distance is computed below.',
      'Uranus, la géante de glace qui tourne couchée sur le côté, fait le tour du Soleil en 84 ans ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Uranus from the Sun and the Earth, and why its seasons last 21 years.',
      'Distance en direct d’Uranus au Soleil et à la Terre, et pourquoi ses saisons durent 21 ans.',
    ),
    intro: L(
      'Uranus was the first planet discovered with a telescope, by William Herschel in 1781. It is an ice giant: under its atmosphere of hydrogen and helium lies a thick layer of water, methane and ammonia, and the methane, which absorbs red light, gives it its pale blue-green colour. Its strangest feature is its tilt: its axis lies almost in the plane of its orbit, so it rolls around the Sun on its side, perhaps knocked over by a giant impact long ago. As a result, each pole has about 42 years of daylight followed by 42 years of night, and each season lasts about 21 years. Only one spacecraft has visited Uranus: Voyager 2, which flew past in January 1986.',
      'Uranus est la première planète découverte au télescope, par William Herschel en 1781. C’est une géante de glace : sous son atmosphère d’hydrogène et d’hélium se trouve une épaisse couche d’eau, de méthane et d’ammoniac, et le méthane, qui absorbe la lumière rouge, lui donne sa couleur bleu-vert pâle. Sa particularité la plus étrange est son inclinaison : son axe est presque couché dans le plan de son orbite, si bien qu’elle roule autour du Soleil sur le côté, peut-être renversée par un impact géant il y a longtemps. Chaque pôle connaît donc environ 42 ans de jour suivis de 42 ans de nuit, et chaque saison dure environ 21 ans. Une seule sonde a visité Uranus : Voyager 2, qui l’a survolée en janvier 1986.',
    ),
    faq: [
      {
        q: L('Can I see Uranus with the naked eye?', 'Peut-on voir Uranus à l’œil nu ?'),
        a: L(
          'Just barely, under a very dark sky and if you know exactly where to look; binoculars show it as a faint greenish star.',
          'Tout juste, sous un ciel très noir et en sachant exactement où regarder ; aux jumelles, elle apparaît comme une faible étoile verdâtre.',
        ),
      },
      {
        q: L('Does Uranus have rings?', 'Uranus a-t-elle des anneaux ?'),
        a: L(
          'Yes, thin dark rings, discovered in 1977 when Uranus passed in front of a star and the star blinked several times before and after.',
          'Oui, des anneaux fins et sombres, découverts en 1977 quand Uranus est passée devant une étoile et que l’étoile a clignoté plusieurs fois avant et après.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'uranus', follow: true, hideMissions: true },
    related: ['voyager-2', 'miranda', 'neptune'],
  },
  {
    id: 'neptune',
    theme: 'solar',
    kind: 'planet',
    target: 'neptune',
    slug: L('where-is-neptune', 'ou-est-neptune'),
    question: L('Where is Neptune now?', 'Où est Neptune ?'),
    lead: L(
      'Neptune, the farthest planet, takes about 165 years to go around the Sun, some 30 times farther out than the Earth; its live distance is computed below.',
      'Neptune, la planète la plus lointaine, met environ 165 ans à faire le tour du Soleil, quelque 30 fois plus loin que la Terre ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Neptune from the Sun and the Earth, and how it was found by calculation before anyone saw it.',
      'Distance en direct de Neptune au Soleil et à la Terre, et comment elle a été trouvée par le calcul avant d’être vue.',
    ),
    intro: L(
      'Neptune is the only planet found by mathematics. In the 1840s, Uranus was not quite following the path predicted for it, as if something unseen were tugging on it. The French astronomer Urbain Le Verrier calculated where an unknown planet should be, and on 23 September 1846 Johann Galle in Berlin found Neptune within about one degree of the predicted spot. Like Uranus, it is an ice giant, a deeper blue, with the fastest winds measured in the solar system, up to about 2,000 km/h. Voyager 2, the only spacecraft to visit it, flew past in August 1989 and saw a giant dark storm. Neptune’s largest moon, Triton, orbits backwards, a sign that it was probably captured.',
      'Neptune est la seule planète trouvée par les mathématiques. Dans les années 1840, Uranus ne suivait pas tout à fait la trajectoire prévue, comme si quelque chose d’invisible la tirait. L’astronome français Urbain Le Verrier calcula où devait se trouver une planète inconnue, et le 23 septembre 1846, Johann Galle, à Berlin, trouva Neptune à environ un degré de l’endroit prédit. Comme Uranus, c’est une géante de glace, d’un bleu plus profond, où soufflent les vents les plus rapides mesurés dans le système solaire, jusqu’à 2 000 km/h environ. Voyager 2, la seule sonde à l’avoir visitée, l’a survolée en août 1989 et y a vu une gigantesque tempête sombre. Sa plus grande lune, Triton, tourne à l’envers, signe qu’elle a sans doute été capturée.',
    ),
    faq: [
      {
        q: L('Can I see Neptune with the naked eye?', 'Peut-on voir Neptune à l’œil nu ?'),
        a: L(
          'No, it is too faint; binoculars or a small telescope show it as a bluish star, which you recognise only because it moves slowly against the others.',
          'Non, elle est trop faible ; des jumelles ou une petite lunette la montrent comme une étoile bleutée, qu’on reconnaît seulement parce qu’elle se déplace lentement parmi les autres.',
        ),
      },
      {
        q: L(
          'Has Neptune completed an orbit since its discovery?',
          'Neptune a-t-elle fait un tour complet depuis sa découverte ?',
        ),
        a: L(
          'Yes, just one: in 2011 it came back to where it was found in 1846, 165 years earlier.',
          'Oui, un seul : en 2011, elle est revenue là où elle avait été découverte en 1846, 165 ans plus tôt.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'neptune', follow: true, hideMissions: true },
    related: ['voyager-2', 'triton', 'uranus'],
  },
  {
    id: 'ceres',
    theme: 'solar',
    kind: 'planet',
    target: 'ceres',
    slug: L('where-is-ceres', 'ou-est-ceres'),
    question: L('Where is Ceres now?', 'Où est Cérès ?'),
    lead: L(
      'Ceres, the only dwarf planet in the asteroid belt, goes around the Sun in 4.6 years between Mars and Jupiter; its live distance is computed below.',
      'Cérès, la seule planète naine de la ceinture d’astéroïdes, fait le tour du Soleil en 4,6 ans entre Mars et Jupiter ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the dwarf planet Ceres from the Sun and the Earth, and how it went from planet to asteroid to dwarf planet.',
      'Distance en direct de la planète naine Cérès au Soleil et à la Terre, et comment elle est passée de planète à astéroïde puis à planète naine.',
    ),
    intro: L(
      'Ceres has changed category three times. Giuseppe Piazzi found it on 1 January 1801 and it was hailed as a new planet; but as many smaller bodies were found on similar orbits, it became the largest of the asteroids. In 2006 the International Astronomical Union made it a dwarf planet: about 940 km across, it is massive enough for its own gravity to pull it into a round shape, but it shares its orbit with countless asteroids. NASA’s Dawn orbited it from 2015 to 2018 and solved the mystery of the bright spots in Occator crater: deposits of salt, left where salty water rose from below and evaporated. Ceres may still hide pockets of brine under its crust.',
      'Cérès a changé trois fois de catégorie. Giuseppe Piazzi la découvrit le 1er janvier 1801 et on la salua comme une nouvelle planète ; mais quand on trouva de nombreux corps plus petits sur des orbites voisines, elle devint le plus gros des astéroïdes. En 2006, l’Union astronomique internationale en fit une planète naine : avec environ 940 km de diamètre, elle a assez de masse pour que sa propre gravité lui donne une forme ronde, mais elle partage son orbite avec d’innombrables astéroïdes. La sonde Dawn de la NASA a tourné autour d’elle de 2015 à 2018 et a résolu le mystère des taches brillantes du cratère Occator : des dépôts de sel, laissés là où de l’eau salée est remontée des profondeurs puis s’est évaporée. Cérès cache peut-être encore des poches de saumure sous sa croûte.',
    ),
    faq: [
      {
        q: L('Can I see Ceres in the sky?', 'Peut-on voir Cérès dans le ciel ?'),
        a: L(
          'With binoculars, when it is well placed: it looks like a faint star that shifts a little among the others from night to night.',
          'Aux jumelles, quand elle est bien placée : elle ressemble à une faible étoile qui se déplace un peu parmi les autres d’une nuit à l’autre.',
        ),
      },
      {
        q: L('Is Ceres a planet or an asteroid?', 'Cérès est-elle une planète ou un astéroïde ?'),
        a: L(
          'Officially a dwarf planet, the only one in the inner solar system; it alone holds about a quarter of the mass of the whole asteroid belt.',
          'Officiellement une planète naine, la seule du système solaire intérieur ; elle contient à elle seule environ le quart de la masse de toute la ceinture d’astéroïdes.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'ceres', follow: true, hideMissions: true },
    related: ['dwarf-planets', '4-vesta', 'asteroids'],
  },
  {
    id: 'haumea',
    theme: 'solar',
    kind: 'planet',
    target: 'haumea',
    slug: L('where-is-haumea', 'ou-est-haumea'),
    question: L('Where is Haumea now?', 'Où est Hauméa ?'),
    lead: L(
      'Haumea, a dwarf planet of the Kuiper Belt beyond Neptune, goes around the Sun in about 284 years; its live distance is computed below.',
      'Hauméa, une planète naine de la ceinture de Kuiper au-delà de Neptune, fait le tour du Soleil en 284 ans environ ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the dwarf planet Haumea from the Sun and the Earth, and why its fast spin stretched it into an egg shape.',
      'Distance en direct de la planète naine Hauméa au Soleil et à la Terre, et pourquoi sa rotation rapide l’a étirée en forme d’œuf.',
    ),
    intro: L(
      'Haumea spins on itself in only 3.9 hours, faster than any other body of its size in the solar system. That spin has stretched it: instead of a ball, it is an elongated egg about 2,300 km long but only about 1,000 km thick, the way a spinning lump of soft dough flattens and spreads out. It still counts as a dwarf planet, because that shape is what its gravity and its spin balance into. Its size was measured on 21 January 2017, when it passed in front of a star: telescopes at several places timed how long the star disappeared, tracing its outline, and found a ring around it as well. Two small moons, Hiʻiaka and Namaka, go around it.',
      'Hauméa tourne sur elle-même en 3,9 heures seulement, plus vite que tout autre corps de sa taille dans le système solaire. Cette rotation l’a étirée : au lieu d’une boule, c’est un œuf allongé d’environ 2 300 km de long mais de 1 000 km d’épaisseur seulement, comme une boule de pâte molle qu’on fait tourner s’aplatit et s’étale. Elle compte pourtant comme planète naine, car cette forme est l’équilibre entre sa gravité et sa rotation. Sa taille a été mesurée le 21 janvier 2017, quand elle est passée devant une étoile : des télescopes en plusieurs endroits ont chronométré la disparition de l’étoile, traçant son contour, et ont aussi découvert un anneau autour d’elle. Deux petites lunes, Hiʻiaka et Namaka, tournent autour d’elle.',
    ),
    faq: [
      {
        q: L('Who discovered Haumea?', 'Qui a découvert Hauméa ?'),
        a: L(
          'Two teams claim it: Mike Brown’s in the United States and José Luis Ortiz’s in Spain, who both reported it in 2005; the discovery is still disputed. It is named after the Hawaiian goddess of birth.',
          'Deux équipes la revendiquent : celle de Mike Brown aux États-Unis et celle de José Luis Ortiz en Espagne, qui l’ont toutes deux annoncée en 2005 ; la découverte reste disputée. Elle porte le nom de la déesse hawaïenne de la naissance.',
        ),
      },
      {
        q: L('Is the shape shown in the 3D view exact?', 'La forme montrée dans la vue 3D est-elle exacte ?'),
        a: L(
          'Its dimensions are the measured ones, but which way its long axis points at a given moment is illustrative, because the timing of its rotation has not been published.',
          'Ses dimensions sont celles mesurées, mais l’orientation de son grand axe à un instant donné est indicative, car la phase de sa rotation n’a pas été publiée.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'haumea', follow: true, hideMissions: true },
    related: ['dwarf-planets', 'makemake', 'quaoar'],
  },
  {
    id: 'makemake',
    theme: 'solar',
    kind: 'planet',
    target: 'makemake',
    slug: L('where-is-makemake', 'ou-est-makemake'),
    question: L('Where is Makemake now?', 'Où est Makémaké ?'),
    lead: L(
      'Makemake, a dwarf planet of the Kuiper Belt, goes around the Sun in about 305 years, far beyond Neptune; its live distance is computed below.',
      'Makémaké, une planète naine de la ceinture de Kuiper, fait le tour du Soleil en 305 ans environ, bien au-delà de Neptune ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the dwarf planet Makemake from the Sun and the Earth, and what the Kuiper Belt beyond Neptune is.',
      'Distance en direct de la planète naine Makémaké au Soleil et à la Terre, et ce qu’est la ceinture de Kuiper au-delà de Neptune.',
    ),
    intro: L(
      'Makemake lives in the Kuiper Belt, a vast ring of icy bodies beyond Neptune, about 30 to 50 times farther from the Sun than the Earth. These are leftovers from the birth of the planets: out there, the material was too spread out to build a large planet, so it stayed as thousands of small frozen worlds, from Pluto and Makemake down to tiny lumps. Makemake, about 1,430 km across, is one of the largest. Discovered in 2005 by Mike Brown, Chad Trujillo and David Rabinowitz, it is named after the creator god of the people of Rapa Nui (Easter Island). Its reddish surface is covered with frozen methane, and in 2015 the Hubble telescope spotted a small, dark moon around it, nicknamed MK2.',
      'Makémaké vit dans la ceinture de Kuiper, un vaste anneau de corps glacés au-delà de Neptune, entre 30 et 50 fois environ plus loin du Soleil que la Terre. Ce sont des restes de la naissance des planètes : là-bas, la matière était trop dispersée pour former une grosse planète, et elle est restée sous forme de milliers de petits mondes gelés, de Pluton et Makémaké jusqu’à de minuscules blocs. Makémaké, environ 1 430 km de diamètre, est l’un des plus grands. Découverte en 2005 par Mike Brown, Chad Trujillo et David Rabinowitz, elle porte le nom du dieu créateur du peuple de Rapa Nui (l’île de Pâques). Sa surface rougeâtre est couverte de méthane gelé, et en 2015 le télescope Hubble a repéré autour d’elle une petite lune sombre, surnommée MK2.',
    ),
    faq: [
      {
        q: L('Has a spacecraft visited Makemake?', 'Une sonde a-t-elle visité Makémaké ?'),
        a: L(
          'No. Everything we know comes from telescopes; New Horizons, which flew past Pluto, is far from it.',
          'Non. Tout ce qu’on en sait vient des télescopes ; New Horizons, qui a survolé Pluton, en est très loin.',
        ),
      },
      {
        q: L('Can I see Makemake with a telescope?', 'Peut-on voir Makémaké au télescope ?'),
        a: L(
          'Only with a large amateur telescope or a camera, as a very faint point that moves slowly among the stars.',
          'Seulement avec un gros télescope d’amateur ou un appareil photo, comme un point très faible qui se déplace lentement parmi les étoiles.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'makemake', follow: true, hideMissions: true },
    related: ['dwarf-planets', 'haumea', 'eris'],
  },
  {
    id: 'eris',
    theme: 'solar',
    kind: 'planet',
    target: 'eris',
    slug: L('where-is-eris', 'ou-est-eris'),
    question: L('Where is Eris now?', 'Où est Éris ?'),
    lead: L(
      'Eris, the most massive known dwarf planet, takes about 559 years to go around the Sun on a stretched orbit far beyond Neptune; its live distance is computed below.',
      'Éris, la plus massive des planètes naines connues, met environ 559 ans à faire le tour du Soleil sur une orbite étirée, bien au-delà de Neptune ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the dwarf planet Eris from the Sun and the Earth, the world whose discovery made Pluto a dwarf planet.',
      'Distance en direct de la planète naine Éris au Soleil et à la Terre, le monde dont la découverte a fait de Pluton une planète naine.',
    ),
    intro: L(
      'When Mike Brown, Chad Trujillo and David Rabinowitz announced Eris in 2005, it looked bigger than Pluto. Should it become the tenth planet? The question forced the International Astronomical Union to define the word “planet” in 2006, and both Eris and Pluto became dwarf planets. Fittingly, Eris is named after the Greek goddess of discord. We now know it is about 2,330 km across, slightly smaller than Pluto, but about a quarter more massive. How can anyone weigh a world so far away? Thanks to its moon, Dysnomia: the time a moon takes to go around and the size of its orbit reveal the mass that holds it, the same law that gives the Sun’s mass from the Earth’s orbit.',
      'Quand Mike Brown, Chad Trujillo et David Rabinowitz ont annoncé Éris en 2005, elle semblait plus grande que Pluton. Devait-elle devenir la dixième planète ? La question a obligé l’Union astronomique internationale à définir le mot « planète » en 2006, et Éris comme Pluton sont devenues des planètes naines. Comme il se doit, Éris porte le nom de la déesse grecque de la discorde. On sait aujourd’hui qu’elle mesure environ 2 330 km, un peu moins que Pluton, mais qu’elle est environ un quart plus massive. Comment peser un monde si lointain ? Grâce à sa lune, Dysnomie : le temps qu’une lune met à faire le tour et la taille de son orbite révèlent la masse qui la retient, la même loi qui donne la masse du Soleil à partir de l’orbite de la Terre.',
    ),
    faq: [
      {
        q: L('Is Eris bigger than Pluto?', 'Éris est-elle plus grande que Pluton ?'),
        a: L(
          'Slightly smaller, as measured when it passed in front of a star, but heavier: it must be made of more rock and less ice than Pluto.',
          'Un peu plus petite, d’après la mesure faite quand elle est passée devant une étoile, mais plus lourde : elle doit contenir plus de roche et moins de glace que Pluton.',
        ),
      },
      {
        q: L('Where does Eris orbit?', 'Où se trouve l’orbite d’Éris ?'),
        a: L(
          'In the scattered disc, beyond the Kuiper Belt: its orbit is stretched and steeply tilted, probably because Neptune flung it outwards long ago.',
          'Dans le disque des objets épars, au-delà de la ceinture de Kuiper : son orbite est étirée et fortement inclinée, sans doute parce que Neptune l’a projetée vers l’extérieur il y a longtemps.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'eris', follow: true, hideMissions: true },
    related: ['dwarf-planets', 'pluto', 'sedna'],
  },
  {
    id: 'gonggong',
    theme: 'solar',
    kind: 'planet',
    target: 'gonggong',
    slug: L('where-is-gonggong', 'ou-est-gonggong'),
    question: L('Where is Gonggong now?', 'Où est Gonggong ?'),
    lead: L(
      'Gonggong, a dwarf planet candidate of the scattered disc beyond Neptune, takes about 550 years to go around the Sun; its live distance is computed below.',
      'Gonggong, un candidat planète naine du disque des objets épars au-delà de Neptune, met environ 550 ans à faire le tour du Soleil ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Gonggong, a dwarf planet candidate, from the Sun and the Earth, and how its heat glow revealed its size.',
      'Distance en direct de Gonggong, candidat planète naine, au Soleil et à la Terre, et comment sa chaleur a révélé sa taille.',
    ),
    intro: L(
      'How big is a dot of light billions of kilometres away? Its brightness alone cannot say: a small, shiny body and a large, dark one can look the same. Astronomers solved this for Gonggong by also measuring its heat glow in infrared light: a dark surface absorbs more sunlight and glows warmer, so combining both measurements gives the size and the darkness. Gonggong is about 1,230 km across, one of the largest bodies beyond Neptune, with a reddish surface holding water ice and methane. It is a dwarf planet candidate: it is probably round, but the International Astronomical Union has not recognised it. Its stretched orbit takes it from 33 to 101 times the Earth’s distance from the Sun.',
      'Quelle taille a un point lumineux à des milliards de kilomètres ? Son éclat seul ne suffit pas : un petit corps brillant et un grand corps sombre peuvent se ressembler. Pour Gonggong, les astronomes ont aussi mesuré sa lueur de chaleur en lumière infrarouge : une surface sombre absorbe plus de lumière solaire et rayonne plus de chaleur, et les deux mesures réunies donnent la taille et la noirceur. Gonggong mesure environ 1 230 km, l’un des plus gros corps au-delà de Neptune, et sa surface rougeâtre contient de la glace d’eau et du méthane. C’est un candidat planète naine : il est sans doute rond, mais l’Union astronomique internationale ne l’a pas reconnu. Son orbite étirée le mène de 33 à 101 fois la distance Terre–Soleil.',
    ),
    faq: [
      {
        q: L('Where does the name Gonggong come from?', 'D’où vient le nom de Gonggong ?'),
        a: L(
          'From a Chinese water god; the name was given in 2020. Its moon, found in Hubble images, is named Xiangliu, after a nine-headed serpent that served him.',
          'D’un dieu chinois de l’eau ; le nom lui a été donné en 2020. Sa lune, repérée sur des images de Hubble, s’appelle Xiangliu, d’après un serpent à neuf têtes qui le servait.',
        ),
      },
      {
        q: L(
          'Why is Gonggong not an official dwarf planet?',
          'Pourquoi Gonggong n’est-il pas une planète naine officielle ?',
        ),
        a: L(
          'To be one, a body must be shown to be round; that is hard to prove for something so far away, so it stays a candidate, like Quaoar, Orcus and Sedna.',
          'Pour en être une, il faut montrer qu’un corps est rond ; c’est difficile à prouver pour un objet si lointain, et il reste donc candidat, comme Quaoar, Orcus et Sedna.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'gonggong', follow: true, hideMissions: true },
    related: ['dwarf-planets', 'eris', 'quaoar'],
  },
  {
    id: 'quaoar',
    theme: 'solar',
    kind: 'planet',
    target: 'quaoar',
    slug: L('where-is-quaoar', 'ou-est-quaoar'),
    question: L('Where is Quaoar now?', 'Où est Quaoar ?'),
    lead: L(
      'Quaoar, a dwarf planet candidate of the Kuiper Belt, goes around the Sun in about 284 years on a nearly circular orbit; its live distance is computed below.',
      'Quaoar, un candidat planète naine de la ceinture de Kuiper, fait le tour du Soleil en 284 ans environ sur une orbite presque circulaire ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Quaoar, a dwarf planet candidate, from the Sun and the Earth, and why its far-off rings puzzle astronomers.',
      'Distance en direct de Quaoar, candidat planète naine, au Soleil et à la Terre, et pourquoi ses anneaux lointains intriguent les astronomes.',
    ),
    intro: L(
      'Quaoar, about 1,100 km across, was discovered in 2002 by Chad Trujillo and Mike Brown and named after the creator deity of the Tongva people of the Los Angeles area. It is a dwarf planet candidate, not yet recognised by the International Astronomical Union. Its surprise came when it passed in front of stars: the starlight dimmed briefly well before and after the body itself, revealing two thin rings. That was unexpected. Close to a body, its tides pull apart clumps of material, so they spread into rings; farther out, the clumps should gather into a moon. Quaoar’s rings lie much farther out than that limit, and astronomers are still working out how they survive. Its moon, Weywot, may help keep them in place.',
      'Quaoar, environ 1 100 km de diamètre, a été découvert en 2002 par Chad Trujillo et Mike Brown, et porte le nom de la divinité créatrice du peuple tongva de la région de Los Angeles. C’est un candidat planète naine, pas encore reconnu par l’Union astronomique internationale. Sa surprise est venue quand il est passé devant des étoiles : leur lumière a faibli brièvement bien avant et bien après le corps lui-même, révélant deux anneaux fins. C’était inattendu. Près d’un corps, ses marées séparent les amas de matière, qui s’étalent en anneaux ; plus loin, ils devraient se rassembler en une lune. Les anneaux de Quaoar se trouvent bien au-delà de cette limite, et les astronomes cherchent encore comment ils survivent. Sa lune, Weywot, aide peut-être à les maintenir.',
    ),
    faq: [
      {
        q: L(
          'How do you find rings around such a distant body?',
          'Comment trouve-t-on des anneaux autour d’un corps si lointain ?',
        ),
        a: L(
          'By watching it pass in front of a star, an occultation: the star blinks out for a moment each time a ring crosses it, and telescopes in several places map them.',
          'En le regardant passer devant une étoile, ce qu’on appelle une occultation : l’étoile s’éteint un instant chaque fois qu’un anneau la cache, et des télescopes en plusieurs endroits les cartographient.',
        ),
      },
      {
        q: L('Do other dwarf planets have rings?', 'D’autres planètes naines ont-elles des anneaux ?'),
        a: L(
          'Yes: a ring was found around Haumea in 2017, also during an occultation. Rings around small bodies were thought impossible before the 2010s.',
          'Oui : un anneau a été découvert autour de Hauméa en 2017, lui aussi lors d’une occultation. On croyait les anneaux impossibles autour de petits corps avant les années 2010.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'quaoar', follow: true, hideMissions: true },
    related: ['dwarf-planets', 'haumea', 'saturn'],
  },
  {
    id: 'orcus',
    theme: 'solar',
    kind: 'planet',
    target: 'orcus',
    slug: L('where-is-orcus', 'ou-est-orcus'),
    question: L('Where is Orcus now?', 'Où est Orcus ?'),
    lead: L(
      'Orcus, a dwarf planet candidate of the Kuiper Belt, goes around the Sun in about 247 years, on an orbit much like Pluto’s; its live distance is computed below.',
      'Orcus, un candidat planète naine de la ceinture de Kuiper, fait le tour du Soleil en 247 ans environ, sur une orbite très semblable à celle de Pluton ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Orcus, a dwarf planet candidate, from the Sun and the Earth, and why it is called the anti-Pluto.',
      'Distance en direct d’Orcus, candidat planète naine, au Soleil et à la Terre, et pourquoi on le surnomme l’anti-Pluton.',
    ),
    intro: L(
      'Orcus is a plutino: like Pluto, it goes around the Sun exactly twice while Neptune goes around three times. This regular rhythm, called an orbital resonance, protects it: each time Orcus comes closest to the Sun, Neptune is far away, so the giant planet never gets near enough to throw it off course. Orcus and Pluto have orbits of the same size and period, but Orcus is always on the opposite side of its orbit, which earned it the nickname “anti-Pluto”. Discovered in 2004 by Mike Brown, Chad Trujillo and David Rabinowitz, it is about 910 km across and a dwarf planet candidate. Its large moon Vanth is about half its size, a pair a little like Pluto and Charon.',
      'Orcus est un plutino : comme Pluton, il fait exactement deux fois le tour du Soleil pendant que Neptune en fait trois. Ce rythme régulier, qu’on appelle une résonance orbitale, le protège : chaque fois qu’Orcus passe au plus près du Soleil, Neptune est loin, et la planète géante ne s’approche jamais assez pour le dévier. Orcus et Pluton ont des orbites de même taille et de même période, mais Orcus est toujours du côté opposé de son orbite, d’où son surnom d’« anti-Pluton ». Découvert en 2004 par Mike Brown, Chad Trujillo et David Rabinowitz, il mesure environ 910 km et c’est un candidat planète naine. Sa grosse lune Vanth fait environ la moitié de sa taille, un couple qui rappelle un peu Pluton et Charon.',
    ),
    faq: [
      {
        q: L('Why is it called Orcus?', 'Pourquoi s’appelle-t-il Orcus ?'),
        a: L(
          'Orcus is a Roman god of the underworld, like Pluto: a fitting name for Pluto’s mirror image. Its moon Vanth is named after an Etruscan spirit who guides the dead.',
          'Orcus est un dieu romain des Enfers, comme Pluton : un nom bien choisi pour le reflet de Pluton. Sa lune Vanth porte le nom d’un esprit étrusque qui guide les morts.',
        ),
      },
      {
        q: L('Can Orcus and Pluto collide?', 'Orcus et Pluton peuvent-ils entrer en collision ?'),
        a: L(
          'No: both are held in the same rhythm with Neptune, which keeps each of them on its own side of the orbit, far from the other.',
          'Non : tous deux sont tenus dans le même rythme avec Neptune, qui maintient chacun de son côté de l’orbite, loin de l’autre.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'orcus', follow: true, hideMissions: true },
    related: ['pluto', 'neptune', 'dwarf-planets'],
  },
  {
    id: 'sedna',
    theme: 'solar',
    kind: 'planet',
    target: 'sedna',
    slug: L('where-is-sedna', 'ou-est-sedna'),
    question: L('Where is Sedna now?', 'Où est Sedna ?'),
    lead: L(
      'Sedna, a dwarf planet candidate, follows one of the largest known orbits in the solar system, taking about 11,000 years to go around the Sun; its live distance is computed below.',
      'Sedna, un candidat planète naine, suit l’une des plus grandes orbites connues du système solaire et met environ 11 000 ans à faire le tour du Soleil ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Sedna, a dwarf planet candidate, from the Sun and the Earth, and the mystery of its enormous orbit.',
      'Distance en direct de Sedna, candidat planète naine, au Soleil et à la Terre, et le mystère de son orbite immense.',
    ),
    intro: L(
      'Sedna’s orbit is a puzzle. It never comes closer to the Sun than 76 times the Earth’s distance, and swings out to about 900 times that distance. Most distant bodies were flung outward by Neptune, but such a body keeps coming back near Neptune’s orbit; Sedna never does, so something else must have shaped its path. Perhaps a star passed close to the Sun long ago, when the Sun was born in a cluster of stars, or perhaps an unseen planet still orbits far away. Discovered in 2003 by Mike Brown, Chad Trujillo and David Rabinowitz and named after an Inuit sea goddess, Sedna is roughly 900 km across and one of the reddest objects in the solar system. It is a dwarf planet candidate.',
      'L’orbite de Sedna est une énigme. Il ne s’approche jamais du Soleil à moins de 76 fois la distance Terre–Soleil, et s’en éloigne jusqu’à environ 900 fois cette distance. La plupart des corps lointains ont été projetés vers l’extérieur par Neptune, mais un tel corps revient toujours près de l’orbite de Neptune ; Sedna, jamais : autre chose a donc dû façonner sa trajectoire. Peut-être une étoile passée près du Soleil il y a longtemps, quand le Soleil est né dans un amas d’étoiles, ou peut-être une planète encore inconnue qui tourne au loin. Découvert en 2003 par Mike Brown, Chad Trujillo et David Rabinowitz et nommé d’après une déesse inuite de la mer, Sedna mesure environ 900 km et c’est l’un des objets les plus rouges du système solaire. C’est un candidat planète naine.',
    ),
    faq: [
      {
        q: L('When will Sedna be closest to the Sun?', 'Quand Sedna sera-t-il au plus près du Soleil ?'),
        a: L(
          'In 2076. Astronomers are studying it now, while it is near that point and at its brightest; afterwards it will fade for thousands of years.',
          'En 2076. Les astronomes l’étudient maintenant, tant qu’il est proche de ce point et à son plus brillant ; ensuite, il pâlira pendant des milliers d’années.',
        ),
      },
      {
        q: L('How big is Sedna?', 'Quelle est la taille de Sedna ?'),
        a: L(
          'Roughly 900 km, but the estimates range from about 650 to 1,200 km: it is too far and too faint to measure precisely yet.',
          'Environ 900 km, mais les estimations vont de 650 à 1 200 km environ : il est encore trop lointain et trop faible pour être mesuré précisément.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'sedna', follow: true, hideMissions: true },
    related: ['dwarf-planets', 'eris', '2026-ed138'],
  },
  {
    id: '2026-ed138',
    theme: 'solar',
    kind: 'planet',
    target: '2026-ed138',
    slug: L('where-is-2026-ed138', 'ou-est-2026-ed138'),
    question: L('Where is 2026 ED138 now?', 'Où est 2026 ED138 ?'),
    lead: L(
      '2026 ED138, the first dwarf planet candidate found by the Vera C. Rubin Observatory, goes around the Sun in about 282 years in the Kuiper Belt; its live distance is computed below.',
      '2026 ED138, la première candidate planète naine trouvée par l’observatoire Vera C. Rubin, fait le tour du Soleil en 282 ans environ dans la ceinture de Kuiper ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of 2026 ED138, the dwarf planet candidate found by the Rubin Observatory, from the Sun and the Earth.',
      'Distance en direct de 2026 ED138, la candidate planète naine trouvée par l’observatoire Rubin, au Soleil et à la Terre.',
    ),
    intro: L(
      'Announced on 27 October 2026, 2026 ED138 was found by Matthew Holman, with Kevin Napier and Mario Jurić, in data from the Vera C. Rubin Observatory, which photographs the whole southern sky again and again. A distant body gives itself away by moving slightly against the stars from one picture to the next: it was spotted 30 times in 2026, then found in older images back to 2016, enough to work out its orbit, tilted 24.5° to that of the Earth. Its size is still uncertain, between 600 and 1,500 km, because it is estimated from its brightness alone, and a small shiny body looks like a large dark one. It must be measured before it can be called a dwarf planet.',
      'Annoncée le 27 octobre 2026, 2026 ED138 a été trouvée par Matthew Holman, avec Kevin Napier et Mario Jurić, dans les données de l’observatoire Vera C. Rubin, qui photographie tout le ciel austral encore et encore. Un corps lointain se trahit en se déplaçant un peu parmi les étoiles d’une image à l’autre : elle a été repérée 30 fois en 2026, puis retrouvée sur des images plus anciennes jusqu’en 2016, assez pour calculer son orbite, inclinée de 24,5° sur celle de la Terre. Sa taille reste incertaine, entre 600 et 1 500 km, car elle est estimée d’après son seul éclat, et un petit corps brillant ressemble à un grand corps sombre. Il faudra la mesurer avant de pouvoir parler de planète naine.',
    ),
    faq: [
      {
        q: L('Why does it have such a strange name?', 'Pourquoi porte-t-elle un nom si étrange ?'),
        a: L(
          '2026 ED138 is a provisional designation, made of the year it was spotted and a code; once its orbit is well known it will receive a number, and later its discoverers may propose a real name.',
          '2026 ED138 est une désignation provisoire, faite de l’année de sa découverte et d’un code ; une fois son orbite bien connue, elle recevra un numéro, et plus tard ses découvreurs pourront proposer un vrai nom.',
        ),
      },
      {
        q: L('Is the size shown in the 3D view real?', 'La taille montrée dans la vue 3D est-elle réelle ?'),
        a: L(
          'No: it is drawn at 1,000 km, in the middle of the estimated range, and its colour has not been measured yet.',
          'Non : elle est dessinée à 1 000 km, au milieu de la fourchette estimée, et sa couleur n’a pas encore été mesurée.',
        ),
      },
    ],
    view: { view: 'solar', sel: '2026-ed138', follow: true, hideMissions: true },
    related: ['dwarf-planets', 'sedna', 'quaoar'],
  },
];
