/** Guide pages of the moons of Jupiter and Saturn (theme `moons`): where each one is around its planet. */
import type { Topic } from './topics';

const L = (en: string, fr: string): { en: string; fr: string } => ({ en, fr });

export const GIANT_MOON_TOPICS: readonly Topic[] = [
  // ------------------------------------------------------------------ Jupiter
  {
    id: 'amalthea',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'moon:amalthea',
    slug: L('where-is-amalthea', 'ou-est-amalthee'),
    question: L('Where is Amalthea now?', 'Où est Amalthée ?'),
    lead: L(
      'Amalthea, a small potato-shaped moon of Jupiter, circles the giant planet in about 12 hours, well inside the orbit of Io; its live position is computed below.',
      'Amalthée, une petite lune de Jupiter en forme de pomme de terre, fait le tour de la planète géante en 12 heures environ, bien à l’intérieur de l’orbite d’Io ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Jupiter’s moon Amalthea from Jupiter and from the Earth, its speed, and why such a small moon is not round.',
      'Distance en direct d’Amalthée, lune de Jupiter, à Jupiter et à la Terre, sa vitesse, et pourquoi une si petite lune n’est pas ronde.',
    ),
    intro: L(
      'Amalthea was discovered in 1892 by the American astronomer Edward Emerson Barnard, looking through a telescope at a tiny point lost in Jupiter’s glare. It is the largest of the small moons that orbit closer to Jupiter than Io. Amalthea is not round: it is an elongated lump about 250 km long. A body only becomes a ball when its own gravity is strong enough to crush its rock and ice into the most compact shape; small moons like Amalthea are too light for that and keep the irregular shape they were born with. The Galileo probe flew past it in 2002 and found it so light for its size that it must be porous, full of empty spaces. Dust knocked off its surface by tiny impacts helps feed Jupiter’s faint rings.',
      'Amalthée a été découverte en 1892 par l’astronome américain Edward Emerson Barnard, qui guettait au télescope un minuscule point noyé dans l’éclat de Jupiter. C’est la plus grande des petites lunes qui tournent plus près de Jupiter qu’Io. Amalthée n’est pas ronde : c’est un bloc allongé d’environ 250 km de long. Un corps ne devient une boule que si sa propre gravité est assez forte pour écraser sa roche et sa glace dans la forme la plus compacte ; les petites lunes comme Amalthée sont trop légères pour cela et gardent la forme irrégulière de leur naissance. La sonde Galileo l’a frôlée en 2002 et l’a trouvée si légère pour sa taille qu’elle doit être poreuse, pleine de vides. La poussière arrachée à sa surface par de minuscules impacts alimente les anneaux ténus de Jupiter.',
    ),
    faq: [
      {
        q: L('Why is Amalthea not round?', 'Pourquoi Amalthée n’est-elle pas ronde ?'),
        a: L(
          'It is too small: its gravity is too weak to squeeze its material into a sphere. Only bodies several hundred kilometres across become round.',
          'Elle est trop petite : sa gravité est trop faible pour tasser sa matière en sphère. Seuls les corps de plusieurs centaines de kilomètres deviennent ronds.',
        ),
      },
      {
        q: L('Can I see Amalthea with a telescope?', 'Peut-on voir Amalthée au télescope ?'),
        a: L(
          'Hardly: it is faint and always very close to Jupiter, whose glare drowns it. Even large amateur telescopes rarely catch it.',
          'Difficilement : elle est faible et toujours très proche de Jupiter, dont l’éclat la noie. Même les gros télescopes d’amateur la saisissent rarement.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'moon:amalthea', follow: true, hideMissions: true },
    related: ['jupiter', 'io', 'juno'],
  },
  {
    id: 'io',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'moon:io',
    slug: L('where-is-io', 'ou-est-io'),
    question: L('Where is Io now?', 'Où est Io ?'),
    lead: L(
      'Io, the innermost of Jupiter’s four large moons and the most volcanic world in the solar system, circles Jupiter in about 42 hours; its live position is computed below.',
      'Io, la plus proche des quatre grandes lunes de Jupiter et le monde le plus volcanique du Système solaire, fait le tour de Jupiter en 42 heures environ ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Jupiter’s moon Io from Jupiter and from the Earth, its speed, and how tides heat it into the most volcanic world.',
      'Distance en direct d’Io, lune de Jupiter, à Jupiter et à la Terre, sa vitesse, et comment les marées en font le monde le plus volcanique.',
    ),
    intro: L(
      'Io is one of the four moons Galileo Galilei discovered in 1610. Slightly larger than our Moon, it is covered with hundreds of active volcanoes, first seen erupting in images from Voyager 1 in 1979; their sulphur paints it yellow, orange and red. Where does the heat come from? Io is caught in a rhythm with its neighbours: each time Ganymede goes once round Jupiter, Europa goes twice and Io four times. These regular tugs keep Io’s orbit slightly stretched, so Jupiter’s enormous gravity squeezes and relaxes it as it moves closer and farther, a little like a ball kneaded in a hand. This tidal heating melts rock inside it. NASA’s Juno probe flew close past Io in 2023 and 2024 and photographed its lava lakes.',
      'Io est l’une des quatre lunes découvertes par Galilée en 1610. Un peu plus grande que notre Lune, elle est couverte de centaines de volcans actifs, vus en éruption pour la première fois sur les images de Voyager 1 en 1979 ; leur soufre la peint de jaune, d’orange et de rouge. D’où vient cette chaleur ? Io est prise dans un rythme avec ses voisines : quand Ganymède fait un tour de Jupiter, Europe en fait deux et Io quatre. Ces tiraillements réguliers gardent l’orbite d’Io légèrement étirée : l’immense gravité de Jupiter la comprime puis la relâche à mesure qu’elle s’approche et s’éloigne, un peu comme une balle pétrie dans la main. Ce chauffage par effet de marée fait fondre la roche en elle. La sonde Juno de la NASA a frôlé Io en 2023 et 2024 et photographié ses lacs de lave.',
    ),
    faq: [
      {
        q: L('Why is Io so volcanic?', 'Pourquoi Io est-elle si volcanique ?'),
        a: L(
          'Jupiter’s tides flex it constantly, and the friction heats its interior enough to melt rock. Its rhythm with Europa and Ganymede keeps this going.',
          'Les marées de Jupiter la déforment sans cesse et le frottement chauffe son intérieur assez pour faire fondre la roche. Son rythme avec Europe et Ganymède entretient ce chauffage.',
        ),
      },
      {
        q: L('Can I see Io with binoculars?', 'Peut-on voir Io aux jumelles ?'),
        a: L(
          'Yes: steady binoculars show Jupiter’s four large moons as small points in a line beside the planet. Io is the one that moves fastest from night to night.',
          'Oui : des jumelles bien tenues montrent les quatre grandes lunes de Jupiter comme de petits points alignés près de la planète. Io est celle qui change le plus vite de place d’une nuit à l’autre.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'moon:io', follow: true, hideMissions: true },
    related: ['jupiter', 'juno', 'europa'],
  },
  {
    id: 'europa',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'moon:europa',
    slug: L('where-is-europa', 'ou-est-europe'),
    question: L('Where is Europa now?', 'Où est Europe ?'),
    lead: L(
      'Europa, the icy moon of Jupiter that hides a salty ocean under its crust, circles Jupiter in about three and a half days; its live position is computed below.',
      'Europe, la lune glacée de Jupiter qui cache un océan salé sous sa croûte, fait le tour de Jupiter en trois jours et demi environ ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Jupiter’s moon Europa from Jupiter and from the Earth, its speed, and the ocean hidden under its ice.',
      'Distance en direct d’Europe, lune de Jupiter, à Jupiter et à la Terre, sa vitesse, et l’océan caché sous sa glace.',
    ),
    intro: L(
      'Europa, discovered by Galileo Galilei in 1610, is a little smaller than our Moon. Its bright surface of water ice is one of the smoothest in the solar system, criss-crossed by long reddish cracks and with few craters, a sign that it is constantly renewed. Under this shell, a few to a few tens of kilometres thick, lies a global ocean of salty liquid water, probably holding more water than all the Earth’s oceans. The Galileo probe found the clue in the 1990s: Europa disturbs Jupiter’s magnetic field the way a layer of salt water would. Tides raised by Jupiter keep that ocean from freezing. Water, heat and chemistry make Europa one of the best places to look for conditions suitable for life, which is why NASA’s Europa Clipper and ESA’s Juice are going there.',
      'Europe, découverte par Galilée en 1610, est un peu plus petite que notre Lune. Sa surface claire de glace d’eau est l’une des plus lisses du Système solaire, sillonnée de longues fissures rougeâtres et presque sans cratères, signe qu’elle se renouvelle sans cesse. Sous cette carapace, épaisse de quelques kilomètres à quelques dizaines, s’étend un océan mondial d’eau liquide salée, qui contient sans doute plus d’eau que tous les océans terrestres. La sonde Galileo en a trouvé l’indice dans les années 1990 : Europe perturbe le champ magnétique de Jupiter comme le ferait une couche d’eau salée. Les marées dues à Jupiter empêchent cet océan de geler. Eau, chaleur et chimie font d’Europe l’un des meilleurs endroits où chercher des conditions favorables à la vie : c’est pourquoi Europa Clipper, de la NASA, et Juice, de l’ESA, s’y rendent.',
    ),
    faq: [
      {
        q: L('Is there really an ocean on Europa?', 'Y a-t-il vraiment un océan sur Europe ?'),
        a: L(
          'Almost certainly: its effect on Jupiter’s magnetic field, its young cracked surface and its shape all point to liquid salt water under the ice.',
          'Presque certainement : son effet sur le champ magnétique de Jupiter, sa surface jeune et fissurée et sa forme indiquent toutes de l’eau salée liquide sous la glace.',
        ),
      },
      {
        q: L('Will Europa Clipper land on Europa?', 'Europa Clipper va-t-elle se poser sur Europe ?'),
        a: L(
          'No: it will orbit Jupiter and fly close past Europa dozens of times, measuring the thickness of the ice, the ocean and the surface chemistry.',
          'Non : elle tournera autour de Jupiter et frôlera Europe des dizaines de fois pour mesurer l’épaisseur de la glace, l’océan et la chimie de la surface.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'moon:europa', follow: true, hideMissions: true },
    related: ['jupiter', 'europa-clipper', 'juice'],
  },
  {
    id: 'ganymede',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'moon:ganymede',
    slug: L('where-is-ganymede', 'ou-est-ganymede'),
    question: L('Where is Ganymede now?', 'Où est Ganymède ?'),
    lead: L(
      'Ganymede, the largest moon in the solar system, bigger than the planet Mercury, circles Jupiter in about a week; its live position is computed below.',
      'Ganymède, la plus grande lune du Système solaire, plus grande que la planète Mercure, fait le tour de Jupiter en une semaine environ ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Jupiter’s moon Ganymede from Jupiter and from the Earth, its speed, and why it is the only moon with its own magnetic field.',
      'Distance en direct de Ganymède, lune de Jupiter, à Jupiter et à la Terre, sa vitesse, et pourquoi c’est la seule lune à avoir un champ magnétique.',
    ),
    intro: L(
      'Ganymede, discovered by Galileo Galilei in 1610, is the largest moon in the solar system: about 5,270 km across, more than the planet Mercury, though only half as heavy since it is made of rock and ice. In 1996 the Galileo probe discovered that it has its own magnetic field, the only moon known to have one. A magnetic field is made by moving, electrically conducting liquid deep inside a body, like the molten iron of the Earth’s core, so Ganymede must have a hot liquid iron core too. Its magnetic field even creates auroras, lights glowing around its poles. Observations of how these auroras rock back and forth suggest a salty ocean deep under its ice. ESA’s Juice probe is to become the first spacecraft to orbit a moon other than our own: Ganymede.',
      'Ganymède, découverte par Galilée en 1610, est la plus grande lune du Système solaire : environ 5 270 km de diamètre, plus que la planète Mercure, mais deux fois moins massive car faite de roche et de glace. En 1996, la sonde Galileo a découvert qu’elle possède son propre champ magnétique, la seule lune connue dans ce cas. Un champ magnétique naît d’un liquide conducteur en mouvement au cœur d’un corps, comme le fer fondu du noyau terrestre : Ganymède doit donc avoir elle aussi un noyau de fer liquide et chaud. Son champ magnétique crée même des aurores, des lueurs autour de ses pôles. La façon dont ces aurores oscillent laisse penser qu’un océan salé se cache sous sa glace. La sonde Juice de l’ESA doit devenir le premier engin à se placer en orbite autour d’une lune autre que la nôtre : Ganymède.',
    ),
    faq: [
      {
        q: L('Is Ganymede bigger than Mercury?', 'Ganymède est-elle plus grande que Mercure ?'),
        a: L(
          'Yes, wider by a few hundred kilometres, but Mercury, made of rock and iron, is about twice as heavy.',
          'Oui, de quelques centaines de kilomètres de diamètre, mais Mercure, faite de roche et de fer, est environ deux fois plus massive.',
        ),
      },
      {
        q: L('Why does a magnetic field matter?', 'Pourquoi un champ magnétique est-il important ?'),
        a: L(
          'It shows that the inside of the moon is hot and partly liquid, and its variations reveal a layer of salt water under the ice.',
          'Il montre que l’intérieur de la lune est chaud et en partie liquide, et ses variations révèlent une couche d’eau salée sous la glace.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'moon:ganymede', follow: true, hideMissions: true },
    related: ['jupiter', 'juice', 'callisto'],
  },
  {
    id: 'callisto',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'moon:callisto',
    slug: L('where-is-callisto', 'ou-est-callisto'),
    question: L('Where is Callisto now?', 'Où est Callisto ?'),
    lead: L(
      'Callisto, the outermost of Jupiter’s four large moons and one of the most cratered worlds known, circles Jupiter in about 17 days; its live position is computed below.',
      'Callisto, la plus éloignée des quatre grandes lunes de Jupiter et l’un des mondes les plus cratérisés connus, fait le tour de Jupiter en 17 jours environ ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Jupiter’s moon Callisto from Jupiter and from the Earth, its speed, and how its craters tell the age of its surface.',
      'Distance en direct de Callisto, lune de Jupiter, à Jupiter et à la Terre, sa vitesse, et ce que ses cratères disent de l’âge de sa surface.',
    ),
    intro: L(
      'Callisto, discovered by Galileo Galilei in 1610, is the third largest moon in the solar system, almost as wide as Mercury. Its dark, icy surface is covered with craters, so many that new ones land on old ones. Craters work like a clock: impacts pile up over time, and nothing on Callisto erases them, no volcanoes, no moving plates, no wind or rain. A surface saturated with craters is therefore very old, about four billion years. Its largest scar, Valhalla, is a huge bullseye of rings left by a giant impact. Callisto orbits far from Jupiter and outside the rhythm that heats Io, Europa and Ganymede, so it has hardly changed since it formed. Even so, the Galileo probe found hints that a salty ocean may lie deep under its ice.',
      'Callisto, découverte par Galilée en 1610, est la troisième plus grande lune du Système solaire, presque aussi large que Mercure. Sa surface sombre et glacée est couverte de cratères, si nombreux que les nouveaux tombent sur les anciens. Les cratères sont une horloge : les impacts s’accumulent avec le temps et rien, sur Callisto, ne les efface, ni volcans, ni plaques en mouvement, ni vent, ni pluie. Une surface saturée de cratères est donc très ancienne, environ quatre milliards d’années. Sa plus grande cicatrice, Valhalla, est une immense cible d’anneaux laissée par un impact géant. Callisto tourne loin de Jupiter, en dehors du rythme qui chauffe Io, Europe et Ganymède : elle a à peine changé depuis sa formation. La sonde Galileo a pourtant trouvé des indices d’un océan salé enfoui sous sa glace.',
    ),
    faq: [
      {
        q: L('Why does Callisto have so many craters?', 'Pourquoi Callisto a-t-elle tant de cratères ?'),
        a: L(
          'Because nothing has erased them for billions of years: no volcanism, no tectonics, no weather. Every impact since its youth is still visible.',
          'Parce que rien ne les a effacés depuis des milliards d’années : ni volcanisme, ni tectonique, ni météo. Chaque impact depuis sa jeunesse est encore visible.',
        ),
      },
      {
        q: L('Will a spacecraft visit Callisto?', 'Une sonde va-t-elle visiter Callisto ?'),
        a: L(
          'Yes: ESA’s Juice is planned to fly past Callisto many times, using its gravity to shape its path before settling around Ganymede.',
          'Oui : la sonde Juice de l’ESA doit survoler Callisto à de nombreuses reprises, en se servant de sa gravité pour modeler sa trajectoire avant de se placer autour de Ganymède.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'moon:callisto', follow: true, hideMissions: true },
    related: ['jupiter', 'juice', 'ganymede'],
  },
  // ------------------------------------------------------------------ Saturn
  {
    id: 'mimas',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'moon:mimas',
    slug: L('where-is-mimas', 'ou-est-mimas'),
    question: L('Where is Mimas now?', 'Où est Mimas ?'),
    lead: L(
      'Mimas, the small moon of Saturn marked by a giant crater, circles Saturn in less than a day, just outside its main rings; its live position is computed below.',
      'Mimas, la petite lune de Saturne marquée d’un cratère géant, fait le tour de Saturne en moins d’une journée, juste au-delà de ses anneaux principaux ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Saturn’s moon Mimas from Saturn and from the Earth, its speed, its giant crater and how it shapes Saturn’s rings.',
      'Distance en direct de Mimas, lune de Saturne, à Saturne et à la Terre, sa vitesse, son cratère géant et son rôle dans les anneaux.',
    ),
    intro: L(
      'Mimas was discovered in 1789 by William Herschel. About 400 km across, it is one of the smallest bodies in the solar system round enough to look like a ball, and slightly egg-shaped because Saturn stretches it. Its giant crater Herschel, about a third as wide as the moon itself, gives it a famous resemblance to a science-fiction space station. Mimas also sculpts Saturn’s rings. The dark gap called the Cassini Division lies where ring particles would go around Saturn exactly twice for each orbit of Mimas. Such a regular rhythm is called a resonance: like a child pushed on a swing at the right moment each time, the particles get a nudge always at the same place, and their orbits are disturbed until that zone is largely emptied.',
      'Mimas a été découverte en 1789 par William Herschel. Large d’environ 400 km, c’est l’un des plus petits corps du Système solaire assez rond pour ressembler à une boule, et un peu ovale car Saturne l’étire. Son cratère géant Herschel, large d’environ un tiers de la lune elle-même, lui donne une ressemblance célèbre avec une station spatiale de science-fiction. Mimas sculpte aussi les anneaux de Saturne. La bande sombre appelée division de Cassini se trouve là où les particules des anneaux feraient exactement deux tours de Saturne pendant que Mimas en fait un. Un rythme aussi régulier s’appelle une résonance : comme un enfant poussé sur une balançoire au bon moment à chaque fois, les particules reçoivent une poussée toujours au même endroit, et leurs orbites sont perturbées jusqu’à ce que cette zone soit en grande partie vidée.',
    ),
    faq: [
      {
        q: L('Why does Mimas have such a big crater?', 'Pourquoi Mimas a-t-elle un si grand cratère ?'),
        a: L(
          'A large impactor struck it long ago. The blow was close to the most Mimas could take without breaking apart.',
          'Un gros projectile l’a heurtée il y a très longtemps. Le choc était proche du maximum que Mimas pouvait encaisser sans se briser.',
        ),
      },
      {
        q: L(
          'How does Mimas make a gap in the rings?',
          'Comment Mimas crée-t-elle un vide dans les anneaux ?',
        ),
        a: L(
          'Particles in the Cassini Division would orbit twice for each orbit of Mimas, so its pull always comes at the same point and pushes them out of that zone.',
          'Dans la division de Cassini, les particules feraient deux tours pendant un tour de Mimas : son attraction revient toujours au même point et les chasse de cette zone.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'moon:mimas', follow: true, hideMissions: true },
    related: ['saturn', 'enceladus', 'tethys'],
  },
  {
    id: 'enceladus',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'moon:enceladus',
    slug: L('where-is-enceladus', 'ou-est-encelade'),
    question: L('Where is Enceladus now?', 'Où est Encelade ?'),
    lead: L(
      'Enceladus, the small icy moon of Saturn that sprays jets of water into space from its south pole, circles Saturn in about 33 hours; its live position is computed below.',
      'Encelade, la petite lune glacée de Saturne qui projette des jets d’eau dans l’espace depuis son pôle Sud, fait le tour de Saturne en 33 heures environ ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Saturn’s moon Enceladus from Saturn and from the Earth, its speed, and the water jets that reveal its ocean.',
      'Distance en direct d’Encelade, lune de Saturne, à Saturne et à la Terre, sa vitesse, et les jets d’eau qui trahissent son océan.',
    ),
    intro: L(
      'Enceladus, discovered by William Herschel in 1789, is only about 500 km across, yet it is one of the most surprising worlds in the solar system. Its fresh ice reflects nearly all the sunlight it receives, making it one of the brightest objects we know. In 2005 the Cassini probe discovered jets of water vapour and ice grains shooting out of four long cracks near its south pole, nicknamed the tiger stripes. They come from a salty ocean under the ice, kept liquid by Saturn’s tides. Cassini flew straight through the jets and tasted them: salt, silica and organic molecules, ingredients that on Earth go with hot water reacting with rock. The ice grains escaping Enceladus also feed Saturn’s wide, faint E ring.',
      'Encelade, découverte par William Herschel en 1789, ne mesure qu’environ 500 km, mais c’est l’un des mondes les plus surprenants du Système solaire. Sa glace fraîche renvoie presque toute la lumière du Soleil qu’elle reçoit, ce qui en fait l’un des objets les plus brillants connus. En 2005, la sonde Cassini a découvert des jets de vapeur d’eau et de grains de glace jaillissant de quatre longues fractures près de son pôle Sud, surnommées les rayures de tigre. Ils viennent d’un océan salé sous la glace, maintenu liquide par les marées de Saturne. Cassini a traversé ces jets et les a goûtés : sel, silice et molécules organiques, des ingrédients qui, sur Terre, accompagnent l’eau chaude réagissant avec la roche. Les grains de glace qui s’échappent d’Encelade alimentent aussi l’anneau E de Saturne, large et ténu.',
    ),
    faq: [
      {
        q: L('Could there be life on Enceladus?', 'Pourrait-il y avoir de la vie sur Encelade ?'),
        a: L(
          'Nobody knows. Its ocean has liquid water, energy and the chemical ingredients life uses on Earth, which makes it a prime target for future missions.',
          'Personne ne le sait. Son océan réunit eau liquide, énergie et les ingrédients chimiques qu’utilise la vie sur Terre, ce qui en fait une cible de choix pour de futures missions.',
        ),
      },
      {
        q: L('What keeps its ocean from freezing?', 'Qu’est-ce qui empêche son océan de geler ?'),
        a: L(
          'Saturn’s tides. Dione’s regular pull keeps the orbit of Enceladus slightly stretched, so Saturn keeps flexing it, and the friction makes heat.',
          'Les marées de Saturne. L’attraction régulière de Dioné garde l’orbite d’Encelade légèrement étirée : Saturne la déforme sans cesse, et le frottement produit de la chaleur.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'moon:enceladus', follow: true, hideMissions: true },
    related: ['saturn', 'dione', 'europa'],
  },
  {
    id: 'tethys',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'moon:tethys',
    slug: L('where-is-tethys', 'ou-est-tethys'),
    question: L('Where is Tethys now?', 'Où est Téthys ?'),
    lead: L(
      'Tethys, an icy moon of Saturn that shares its orbit with two tiny companion moons, circles Saturn in about 45 hours; its live position is computed below.',
      'Téthys, une lune glacée de Saturne qui partage son orbite avec deux minuscules lunes compagnes, fait le tour de Saturne en 45 heures environ ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Saturn’s moon Tethys from Saturn and from the Earth, its speed, and the two tiny Trojan moons that share its orbit.',
      'Distance en direct de Téthys, lune de Saturne, à Saturne et à la Terre, sa vitesse, et les deux petites lunes troyennes qui partagent son orbite.',
    ),
    intro: L(
      'Tethys was discovered in 1684 by Giovanni Domenico Cassini. About 1,060 km across, it is made almost entirely of water ice: it is so light for its size that it would nearly float in water. Its surface bears a huge crater, Odysseus, and a canyon, Ithaca Chasma, that runs across much of the moon. Tethys is not alone on its path. Two small moons, Telesto and Calypso, travel on the same orbit, one ahead of it and one behind, each about a sixth of a lap away. At these two points the pulls of Saturn and Tethys balance so that a small body stays in step instead of drifting. Such companions are called Trojans, after the Trojan asteroids that share Jupiter’s orbit around the Sun in the same way.',
      'Téthys a été découverte en 1684 par Jean-Dominique Cassini. Large d’environ 1 060 km, elle est faite presque entièrement de glace d’eau : elle est si légère pour sa taille qu’elle flotterait presque dans l’eau. Sa surface porte un énorme cratère, Odysseus, et un canyon, Ithaca Chasma, qui parcourt une grande partie de la lune. Téthys n’est pas seule sur son chemin. Deux petites lunes, Télesto et Calypso, suivent la même orbite, l’une devant elle et l’autre derrière, chacune à environ un sixième de tour. En ces deux points, les attractions de Saturne et de Téthys s’équilibrent de sorte qu’un petit corps reste au même rythme au lieu de dériver. On appelle ces compagnons des troyens, comme les astéroïdes troyens qui partagent de la même façon l’orbite de Jupiter autour du Soleil.',
    ),
    faq: [
      {
        q: L('What is a Trojan moon?', 'Qu’est-ce qu’une lune troyenne ?'),
        a: L(
          'A small moon sharing the orbit of a bigger one, about 60 degrees ahead or behind it, where the pulls of the planet and the bigger moon keep it in step.',
          'Une petite lune qui partage l’orbite d’une plus grande, environ 60 degrés devant ou derrière elle, là où les attractions de la planète et de la grande lune la maintiennent au même rythme.',
        ),
      },
      {
        q: L('What is Tethys made of?', 'De quoi Téthys est-elle faite ?'),
        a: L(
          'Mostly water ice with a little rock: its low density, close to that of water, tells us so.',
          'Surtout de glace d’eau avec un peu de roche : sa faible densité, proche de celle de l’eau, nous l’apprend.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'moon:tethys', follow: true, hideMissions: true },
    related: ['saturn', 'dione', 'mimas'],
  },
  {
    id: 'dione',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'moon:dione',
    slug: L('where-is-dione', 'ou-est-dione'),
    question: L('Where is Dione now?', 'Où est Dioné ?'),
    lead: L(
      'Dione, an icy moon of Saturn that always shows Saturn the same face, circles the planet in about two days and 18 hours; its live position is computed below.',
      'Dioné, une lune glacée de Saturne qui montre toujours la même face à Saturne, fait le tour de la planète en deux jours et 18 heures environ ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Saturn’s moon Dione from Saturn and from the Earth, its speed, its ice cliffs and why it always faces Saturn.',
      'Distance en direct de Dioné, lune de Saturne, à Saturne et à la Terre, sa vitesse, ses falaises de glace et pourquoi elle fait face à Saturne.',
    ),
    intro: L(
      'Dione was discovered in 1684 by Giovanni Domenico Cassini. About 1,120 km across, it is made of ice around a rocky core. Like our Moon, it turns once on itself during each trip around its planet, so it always shows Saturn the same face: long ago Saturn’s tides braked its spin until the two matched. As a result Dione has a front side, which leads as it moves along its orbit, and a back side. Seen from afar, the back side shows bright wisps; the Cassini probe revealed them to be bright cliffs of ice hundreds of metres high, cracks in the crust. Dione also shares its orbit with two tiny Trojan moons, Helene and Polydeuces, and its regular pull keeps Enceladus warm.',
      'Dioné a été découverte en 1684 par Jean-Dominique Cassini. Large d’environ 1 120 km, elle est faite de glace autour d’un noyau rocheux. Comme notre Lune, elle fait un tour sur elle-même à chaque tour de sa planète et montre donc toujours la même face à Saturne : il y a longtemps, les marées de Saturne ont freiné sa rotation jusqu’à ce que les deux s’accordent. Dioné a ainsi une face avant, tournée dans le sens de sa marche sur son orbite, et une face arrière. Vue de loin, la face arrière montre des traînées claires ; la sonde Cassini a révélé qu’il s’agit de falaises de glace brillantes hautes de centaines de mètres, des fractures de la croûte. Dioné partage aussi son orbite avec deux minuscules lunes troyennes, Hélène et Pollux, et son attraction régulière garde Encelade au chaud.',
    ),
    faq: [
      {
        q: L('Why does Dione always face Saturn?', 'Pourquoi Dioné fait-elle toujours face à Saturne ?'),
        a: L(
          'Saturn’s tides slowed its rotation until one turn on itself took exactly one orbit. Our Moon faces the Earth for the same reason.',
          'Les marées de Saturne ont ralenti sa rotation jusqu’à ce qu’un tour sur elle-même dure exactement une orbite. Notre Lune fait face à la Terre pour la même raison.',
        ),
      },
      {
        q: L('What are the wisps on Dione?', 'Que sont les traînées claires de Dioné ?'),
        a: L(
          'Bright cliffs of fresh ice along cracks in its crust, seen up close by the Cassini probe.',
          'Des falaises brillantes de glace fraîche le long de fractures de sa croûte, vues de près par la sonde Cassini.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'moon:dione', follow: true, hideMissions: true },
    related: ['saturn', 'enceladus', 'tethys'],
  },
  {
    id: 'rhea',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'moon:rhea',
    slug: L('where-is-rhea', 'ou-est-rhea'),
    question: L('Where is Rhea now?', 'Où est Rhéa ?'),
    lead: L(
      'Rhea, Saturn’s second largest moon, an icy world covered with craters, circles Saturn in about four and a half days; its live position is computed below.',
      'Rhéa, la deuxième plus grande lune de Saturne, un monde glacé couvert de cratères, fait le tour de Saturne en quatre jours et demi environ ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Saturn’s moon Rhea from Saturn and from the Earth, its speed, and the thin oxygen exosphere found around it.',
      'Distance en direct de Rhéa, lune de Saturne, à Saturne et à la Terre, sa vitesse, et la très fine exosphère d’oxygène trouvée autour d’elle.',
    ),
    intro: L(
      'Rhea was discovered in 1672 by Giovanni Domenico Cassini. About 1,530 km across, it is Saturn’s second largest moon after Titan, a cold ball of ice and rock whose old surface is covered with craters. In 2010 the Cassini probe, flying close by, detected around it an extremely thin envelope of oxygen and carbon dioxide. This is not an atmosphere you could breathe or even feel: it is an exosphere, so thin that its molecules almost never bump into each other. The oxygen comes from the ice itself: particles trapped in Saturn’s magnetic field strike the surface and split water molecules apart. Rhea was the first world other than the Earth where a spacecraft directly caught oxygen in the gas around it.',
      'Rhéa a été découverte en 1672 par Jean-Dominique Cassini. Large d’environ 1 530 km, c’est la deuxième plus grande lune de Saturne après Titan, une boule froide de glace et de roche dont la surface ancienne est couverte de cratères. En 2010, la sonde Cassini, passant tout près, a détecté autour d’elle une enveloppe extrêmement ténue d’oxygène et de dioxyde de carbone. Ce n’est pas une atmosphère que l’on pourrait respirer ni même sentir : c’est une exosphère, si fine que ses molécules ne se heurtent presque jamais. L’oxygène vient de la glace elle-même : des particules piégées dans le champ magnétique de Saturne frappent la surface et brisent les molécules d’eau. Rhéa est le premier monde, après la Terre, où une sonde a capté directement de l’oxygène dans le gaz qui l’entoure.',
    ),
    faq: [
      {
        q: L('Does Rhea have an atmosphere?', 'Rhéa a-t-elle une atmosphère ?'),
        a: L(
          'Only an exosphere, trillions of times thinner than the Earth’s air: its gas molecules fly freely without colliding.',
          'Seulement une exosphère, des milliers de milliards de fois plus ténue que l’air terrestre : ses molécules de gaz volent librement sans se heurter.',
        ),
      },
      {
        q: L('Which is Saturn’s largest moon?', 'Quelle est la plus grande lune de Saturne ?'),
        a: L(
          'Titan, more than three times as wide as Rhea. Rhea comes second.',
          'Titan, plus de trois fois plus large que Rhéa. Rhéa arrive en deuxième position.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'moon:rhea', follow: true, hideMissions: true },
    related: ['saturn', 'titan', 'dione'],
  },
  {
    id: 'titan',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'moon:titan',
    slug: L('where-is-titan', 'ou-est-titan'),
    question: L('Where is Titan now?', 'Où est Titan ?'),
    lead: L(
      'Titan, Saturn’s largest moon and the only moon with a thick atmosphere, circles Saturn in about 16 days; its live position is computed below.',
      'Titan, la plus grande lune de Saturne et la seule lune dotée d’une atmosphère épaisse, fait le tour de Saturne en 16 jours environ ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Saturn’s moon Titan from Saturn and from the Earth, its speed, and its rain, rivers and seas of methane.',
      'Distance en direct de Titan, lune de Saturne, à Saturne et à la Terre, sa vitesse, et ses pluies, rivières et mers de méthane.',
    ),
    intro: L(
      'Titan was discovered in 1655 by the Dutch astronomer Christiaan Huygens. Larger than the planet Mercury, it is the second largest moon in the solar system and the only one wrapped in a thick atmosphere, mostly nitrogen like ours, with a pressure at the ground about one and a half times the Earth’s. An orange haze hides its surface. Titan is so cold that methane, a gas on Earth, plays the part of water there: it forms clouds, falls as rain, carves river valleys and fills lakes and seas near the poles, before evaporating again. Titan is the only world besides the Earth known to have liquid on its surface. On 14 January 2005, the European probe Huygens, carried by Cassini, landed there and photographed pebbles of ice.',
      'Titan a été découverte en 1655 par l’astronome néerlandais Christiaan Huygens. Plus grande que la planète Mercure, c’est la deuxième plus grande lune du Système solaire et la seule enveloppée d’une atmosphère épaisse, surtout faite d’azote comme la nôtre, avec une pression au sol environ une fois et demie celle de la Terre. Une brume orangée cache sa surface. Titan est si froide que le méthane, un gaz sur Terre, y joue le rôle de l’eau : il forme des nuages, tombe en pluie, creuse des vallées et remplit des lacs et des mers près des pôles, avant de s’évaporer à nouveau. Titan est le seul monde connu, avec la Terre, à avoir du liquide à sa surface. Le 14 janvier 2005, la sonde européenne Huygens, emportée par Cassini, s’y est posée et a photographié des galets de glace.',
    ),
    faq: [
      {
        q: L('Does it rain on Titan?', 'Pleut-il sur Titan ?'),
        a: L(
          'Yes, but methane, not water. The rain fills lakes and seas, which evaporate again into clouds, a cycle much like the Earth’s water cycle.',
          'Oui, mais du méthane, pas de l’eau. La pluie remplit des lacs et des mers qui s’évaporent à nouveau en nuages, un cycle très proche de celui de l’eau sur Terre.',
        ),
      },
      {
        q: L('Has anything landed on Titan?', 'Un engin s’est-il posé sur Titan ?'),
        a: L(
          'Yes: ESA’s Huygens probe in 2005, the most distant landing ever made. It sent back pictures of a damp, pebbly plain.',
          'Oui : la sonde Huygens de l’ESA en 2005, l’atterrissage le plus lointain jamais réussi. Elle a renvoyé des images d’une plaine humide couverte de galets.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'moon:titan', follow: true, hideMissions: true },
    related: ['saturn', 'hyperion', 'rhea'],
  },
  {
    id: 'hyperion',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'moon:hyperion',
    slug: L('where-is-hyperion', 'ou-est-hyperion'),
    question: L('Where is Hyperion now?', 'Où est Hypérion ?'),
    lead: L(
      'Hyperion, a spongy, irregular moon of Saturn that tumbles unpredictably, circles Saturn in about 21 days just beyond Titan; its live position is computed below.',
      'Hypérion, une lune de Saturne irrégulière et spongieuse qui culbute de façon imprévisible, fait le tour de Saturne en 21 jours environ, juste au-delà de Titan ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Saturn’s moon Hyperion from Saturn and from the Earth, its speed, and why it tumbles chaotically.',
      'Distance en direct d’Hypérion, lune de Saturne, à Saturne et à la Terre, sa vitesse, et pourquoi elle culbute de façon chaotique.',
    ),
    intro: L(
      'Hyperion was discovered in 1848 by William Cranch Bond, his son George and, independently, William Lassell. About 270 km across on average, it is lumpy rather than round, and the Cassini probe showed a surface like a sponge, full of deep, sharp-edged craters. Hyperion is so porous that it is mostly empty space. Its most unusual trait is its rotation: it tumbles chaotically. Its elongated shape lets Saturn’s gravity grab it by one end, its orbit is stretched, and Titan, its large neighbour, tugs on it regularly: Hyperion goes three times around Saturn while Titan goes four. These pushes change its spin from one orbit to the next in a way that cannot be predicted far ahead. That is why the orientation drawn in the view is only indicative.',
      'Hypérion a été découverte en 1848 par William Cranch Bond, son fils George et, de son côté, William Lassell. Large d’environ 270 km en moyenne, elle est bosselée plutôt que ronde, et la sonde Cassini a montré une surface d’éponge, criblée de cratères profonds aux bords nets. Hypérion est si poreuse qu’elle est faite surtout de vide. Son trait le plus étonnant est sa rotation : elle culbute de façon chaotique. Sa forme allongée donne prise à la gravité de Saturne par un bout, son orbite est étirée, et Titan, sa grande voisine, la tire régulièrement : Hypérion fait trois tours de Saturne pendant que Titan en fait quatre. Ces poussées changent sa rotation d’une orbite à l’autre d’une façon impossible à prévoir longtemps à l’avance. C’est pourquoi l’orientation dessinée dans la vue n’est qu’indicative.',
    ),
    faq: [
      {
        q: L('What does chaotic rotation mean?', 'Que veut dire une rotation chaotique ?'),
        a: L(
          'That its spin changes irregularly: a tiny difference today grows into a completely different orientation later, so it cannot be forecast far ahead.',
          'Que sa rotation change de façon irrégulière : une infime différence aujourd’hui devient plus tard une orientation complètement différente, si bien qu’on ne peut pas la prévoir longtemps à l’avance.',
        ),
      },
      {
        q: L('Why does Hyperion look like a sponge?', 'Pourquoi Hypérion ressemble-t-elle à une éponge ?'),
        a: L(
          'It is very porous and its gravity is weak, so impacts dig deep craters instead of throwing debris around to fill them.',
          'Elle est très poreuse et sa gravité est faible : les impacts creusent des cratères profonds au lieu de projeter des débris qui les combleraient.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'moon:hyperion', follow: true, hideMissions: true },
    related: ['saturn', 'titan', 'phoebe'],
  },
  {
    id: 'iapetus',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'moon:iapetus',
    slug: L('where-is-iapetus', 'ou-est-japet'),
    question: L('Where is Iapetus now?', 'Où est Japet ?'),
    lead: L(
      'Iapetus, the two-toned moon of Saturn with one side dark and the other bright, circles Saturn in about 79 days on a tilted orbit; its live position is computed below.',
      'Japet, la lune bicolore de Saturne dont une face est sombre et l’autre claire, fait le tour de Saturne en 79 jours environ sur une orbite inclinée ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Saturn’s moon Iapetus from Saturn and from the Earth, its speed, and why one side is dark and the other bright.',
      'Distance en direct de Japet, lune de Saturne, à Saturne et à la Terre, sa vitesse, et pourquoi une face est sombre et l’autre claire.',
    ),
    intro: L(
      'Iapetus was discovered in 1671 by Giovanni Domenico Cassini, who noticed something strange: he could see it on one side of Saturn but not on the other. The reason is its colouring. Iapetus always shows Saturn the same face, so one side always leads as it moves along its orbit, and that side is as dark as coal, while the other is as bright as snow. The leading side sweeps up dark dust spiralling in from farther out, much of it from Saturn’s distant moon Phoebe. The darkened ice absorbs more sunlight, warms up and slowly evaporates, leaving the dark material behind, while the vapour freezes again on the colder, brighter parts. Iapetus also has a strange ridge of mountains running along its equator, giving it the shape of a walnut.',
      'Japet a été découverte en 1671 par Jean-Dominique Cassini, qui remarqua une chose étrange : il la voyait d’un côté de Saturne mais pas de l’autre. La raison tient à ses couleurs. Japet montre toujours la même face à Saturne, si bien qu’une face est toujours à l’avant sur son orbite ; cette face est sombre comme du charbon, et l’autre claire comme de la neige. La face avant balaie une poussière sombre qui arrive en spirale de plus loin, venue en grande partie de Phœbé, une lune lointaine de Saturne. La glace assombrie absorbe davantage la lumière du Soleil, se réchauffe et s’évapore lentement en laissant le matériau sombre sur place, tandis que la vapeur gèle à nouveau sur les parties plus froides et plus claires. Japet porte aussi une étrange chaîne de montagnes le long de son équateur, qui lui donne une forme de noix.',
    ),
    faq: [
      {
        q: L('Why is Iapetus two-coloured?', 'Pourquoi Japet a-t-elle deux couleurs ?'),
        a: L(
          'Its leading side collects dark dust, and the darkened ice warms and evaporates, leaving the dark side darker and the bright side brighter.',
          'Sa face avant ramasse une poussière sombre, et la glace assombrie se réchauffe et s’évapore : la face sombre devient plus sombre, la face claire plus claire.',
        ),
      },
      {
        q: L('Why did Cassini lose sight of it?', 'Pourquoi Cassini la perdait-il de vue ?'),
        a: L(
          'On one side of Saturn it showed us its bright half, on the other its dark half, too faint for his telescope.',
          'D’un côté de Saturne, elle nous montrait sa moitié claire, de l’autre sa moitié sombre, trop faible pour son télescope.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'moon:iapetus', follow: true, hideMissions: true },
    related: ['saturn', 'phoebe', 'titan'],
  },
  {
    id: 'phoebe',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'moon:phoebe',
    slug: L('where-is-phoebe', 'ou-est-phoebe'),
    question: L('Where is Phoebe now?', 'Où est Phœbé ?'),
    lead: L(
      'Phoebe, a dark, distant moon of Saturn, goes around the planet backwards in about a year and a half; its live position is computed below.',
      'Phœbé, une lune sombre et lointaine de Saturne, tourne autour de la planète à rebours en un an et demi environ ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Saturn’s moon Phoebe from Saturn and from the Earth, its speed, and why it orbits backwards.',
      'Distance en direct de Phœbé, lune de Saturne, à Saturne et à la Terre, sa vitesse, et pourquoi elle tourne à rebours.',
    ),
    intro: L(
      'Phoebe was discovered in 1899 by William Henry Pickering, the first moon found on photographs rather than by eye. About 210 km across, it is dark as soot and covered with craters. It orbits far from Saturn, more than ten times farther than Titan, and it goes around backwards: in the opposite direction to Saturn’s spin and to the large moons. Such a retrograde orbit is a clue to its origin. Moons that form with their planet, in the disc of gas and dust around it, all turn the same way. Phoebe was probably a small icy body from the outer solar system, captured by Saturn’s gravity. The Cassini probe flew past it in 2004, and dust knocked off Phoebe forms a huge, faint ring around Saturn.',
      'Phœbé a été découverte en 1899 par William Henry Pickering : c’est la première lune trouvée sur des photographies plutôt qu’à l’œil. Large d’environ 210 km, elle est noire comme de la suie et couverte de cratères. Elle tourne loin de Saturne, à plus de dix fois la distance de Titan, et à rebours : dans le sens inverse de la rotation de Saturne et des grandes lunes. Une telle orbite rétrograde est un indice de son origine. Les lunes nées avec leur planète, dans le disque de gaz et de poussière qui l’entourait, tournent toutes dans le même sens. Phœbé était sans doute un petit corps glacé des confins du Système solaire, capturé par la gravité de Saturne. La sonde Cassini l’a survolée en 2004, et la poussière arrachée à Phœbé forme autour de Saturne un immense anneau très ténu.',
    ),
    faq: [
      {
        q: L('What is a retrograde orbit?', 'Qu’est-ce qu’une orbite rétrograde ?'),
        a: L(
          'An orbit travelled in the opposite direction to the planet’s rotation. It usually means the moon was captured rather than formed with its planet.',
          'Une orbite parcourue dans le sens inverse de la rotation de la planète. Elle signifie en général que la lune a été capturée plutôt que formée avec sa planète.',
        ),
      },
      {
        q: L('What is the Phoebe ring?', 'Qu’est-ce que l’anneau de Phœbé ?'),
        a: L(
          'A huge, very faint ring of dust knocked off Phoebe by impacts, far outside the bright rings; some of that dust ends up darkening Iapetus.',
          'Un immense anneau de poussière très ténu, arrachée à Phœbé par des impacts, bien au-delà des anneaux brillants ; une partie de cette poussière finit par assombrir Japet.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'moon:phoebe', follow: true, hideMissions: true },
    related: ['saturn', 'iapetus', 'hyperion'],
  },
];
