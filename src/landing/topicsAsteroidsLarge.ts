/** Guide pages of the largest asteroids (over 250 km), one per body, from catalog/asteroids.json. */
import type { Topic } from './topics';

const L = (en: string, fr: string): { en: string; fr: string } => ({ en, fr });

export const LARGE_ASTEROID_TOPICS: readonly Topic[] = [
  {
    id: '4-vesta',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:4-vesta',
    slug: L('where-is-vesta', 'ou-est-vesta'),
    question: L('Where is Vesta now?', 'Où est Vesta ?'),
    lead: L(
      'Vesta, the second-largest body of the asteroid belt, orbits the Sun between Mars and Jupiter; its live distance is computed below.',
      'Vesta, le deuxième plus gros corps de la ceinture d’astéroïdes, tourne autour du Soleil entre Mars et Jupiter ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid Vesta from the Earth and the Sun: a small world with an iron core, mapped by NASA’s Dawn probe.',
      'Distance en direct de l’astéroïde Vesta à la Terre et au Soleil : un petit monde à noyau de fer, cartographié par la sonde Dawn de la NASA.',
    ),
    intro: L(
      'Vesta was discovered by Heinrich Olbers on 29 March 1807. About 525 km across, it is not a simple lump of rock: it is a protoplanet, a world that began to grow into a planet and then stopped. Early in its history it was hot enough to melt inside, so heavy iron sank to form a core while lighter rock rose to form a mantle and a crust, as on the Earth. NASA’s Dawn probe, which orbited it in 2011–2012, confirmed this layered structure. Giant impacts later dug the Rheasilvia basin near its south pole and threw pieces of its crust into space; some of them fall on the Earth as meteorites, so geologists can hold samples of Vesta in their hands.',
      'Vesta a été découvert par Heinrich Olbers le 29 mars 1807. Avec environ 525 km de diamètre, ce n’est pas un simple bloc de roche : c’est une protoplanète, un monde qui a commencé à devenir une planète puis s’est arrêté. Au début de son histoire, il était assez chaud pour fondre à l’intérieur : le fer, lourd, a coulé pour former un noyau, tandis que les roches plus légères remontaient en un manteau et une croûte, comme sur la Terre. La sonde Dawn de la NASA, en orbite autour de lui en 2011–2012, a confirmé cette structure en couches. De grands impacts ont ensuite creusé le bassin de Rheasilvia près de son pôle Sud et projeté des morceaux de sa croûte dans l’espace ; certains tombent sur la Terre en météorites, si bien que les géologues peuvent tenir des échantillons de Vesta dans leurs mains.',
    ),
    faq: [
      {
        q: L('Can I see Vesta with the naked eye?', 'Peut-on voir Vesta à l’œil nu ?'),
        a: L(
          'At its best, just barely, under a very dark sky far from city lights: it is the brightest asteroid. Binoculars then show it easily, as a star-like point that shifts a little from night to night.',
          'Au mieux, tout juste, sous un ciel très noir loin des lumières des villes : c’est l’astéroïde le plus brillant. Des jumelles le montrent alors facilement, comme un point semblable à une étoile qui se déplace un peu d’une nuit à l’autre.',
        ),
      },
      {
        q: L(
          'How do we know that some meteorites come from Vesta?',
          'Comment sait-on que des météorites viennent de Vesta ?',
        ),
        a: L(
          'Their light, split into its colours, shows the same minerals as Vesta’s surface seen through telescopes and by Dawn. These meteorites are called HED, after the three kinds of rock they include.',
          'Leur lumière, décomposée en couleurs, montre les mêmes minéraux que la surface de Vesta observée aux télescopes et par Dawn. On les appelle météorites HED, d’après les trois types de roches qu’elles regroupent.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:4-vesta', follow: true, hideMissions: true },
    related: ['ceres', 'asteroids', 'psyche'],
  },
  {
    id: '2-pallas',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:2-pallas',
    slug: L('where-is-pallas', 'ou-est-pallas'),
    question: L('Where is Pallas now?', 'Où est Pallas ?'),
    lead: L(
      'Pallas, the second asteroid ever discovered, follows an orbit steeply tilted to the plane of the planets; its live distance is computed below.',
      'Pallas, le deuxième astéroïde découvert, suit une orbite fortement inclinée sur le plan des planètes ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid Pallas from the Earth and the Sun: a large, cratered world on an orbit tilted by about 35°.',
      'Distance en direct de l’astéroïde Pallas à la Terre et au Soleil : un grand monde criblé de cratères, sur une orbite inclinée d’environ 35°.',
    ),
    intro: L(
      'Heinrich Olbers found Pallas on 28 March 1802, a year after Ceres, while astronomers were searching for a missing planet between Mars and Jupiter. About 511 km across, it is one of the three largest bodies of the asteroid belt. What sets it apart is its orbit: the planets travel around the Sun in almost the same flat plane, but Pallas’s path is tilted by about 35°, so it climbs far above that plane and then dives far below it. A spacecraft launched from the Earth starts out in the plane of the planets, and changing the tilt of its path takes an enormous amount of fuel. That is why no probe has ever visited Pallas, which we know only through telescopes.',
      'Heinrich Olbers a trouvé Pallas le 28 mars 1802, un an après Cérès, alors que les astronomes cherchaient une planète manquante entre Mars et Jupiter. Avec environ 511 km de diamètre, c’est l’un des trois plus gros corps de la ceinture d’astéroïdes. Ce qui le distingue, c’est son orbite : les planètes tournent autour du Soleil presque dans un même plan, mais la trajectoire de Pallas est inclinée d’environ 35°, si bien qu’il monte loin au-dessus de ce plan puis plonge loin en dessous. Une sonde lancée depuis la Terre part dans le plan des planètes, et changer l’inclinaison de sa trajectoire coûte une quantité énorme de carburant. C’est pourquoi aucune sonde n’a jamais visité Pallas, que l’on ne connaît que par les télescopes.',
    ),
    faq: [
      {
        q: L(
          'Why is Pallas called the “golf ball asteroid”?',
          'Pourquoi surnomme-t-on Pallas l’« astéroïde balle de golf » ?',
        ),
        a: L(
          'Images from ESO’s Very Large Telescope show its surface pitted with large craters, like the dimples of a golf ball.',
          'Les images du Very Large Telescope de l’ESO montrent une surface criblée de grands cratères, comme les alvéoles d’une balle de golf.',
        ),
      },
      {
        q: L('Has any spacecraft flown past Pallas?', 'Une sonde est-elle déjà passée près de Pallas ?'),
        a: L(
          'No: everything we know about it comes from telescopes, on the ground and in space.',
          'Non : tout ce que l’on sait de lui vient des télescopes, au sol et dans l’espace.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:2-pallas', follow: true, hideMissions: true },
    related: ['4-vesta', 'ceres', 'asteroids'],
  },
  {
    id: '10-hygiea',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:10-hygiea',
    slug: L('where-is-hygiea', 'ou-est-hygie'),
    question: L('Where is Hygiea now?', 'Où est Hygie ?'),
    lead: L(
      'Hygiea, the fourth-largest body of the asteroid belt, is so nearly round that it might count as a dwarf planet; its live distance is computed below.',
      'Hygie, le quatrième plus gros corps de la ceinture d’astéroïdes, est si proche d’une sphère qu’il pourrait compter comme planète naine ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid Hygiea from the Earth and the Sun: a dark, nearly round world that might be the smallest dwarf planet.',
      'Distance en direct de l’astéroïde Hygie à la Terre et au Soleil : un monde sombre et presque rond, peut-être la plus petite planète naine.',
    ),
    intro: L(
      'Hygiea was discovered by Annibale de Gasparis in Naples on 12 April 1849. Dark and rich in carbon, it is about 433 km across. Why does its shape matter? Every body pulls on itself with its own gravity. A small asteroid is too weak to change its shape, so it stays a lumpy rock; a large enough body squeezes itself into a ball. Being round is one of the conditions for a dwarf planet, together with orbiting the Sun and not being a moon. Images from ESO’s Very Large Telescope in 2017–2018 showed that Hygiea is nearly round, so it might qualify, but the International Astronomical Union has not reclassified it. Astronomers think a giant impact once shattered it and its pieces gathered again into a sphere.',
      'Hygie a été découvert par Annibale de Gasparis à Naples le 12 avril 1849. Sombre et riche en carbone, il mesure environ 433 km. Pourquoi sa forme compte-t-elle ? Tout corps s’attire lui-même par sa propre gravité. Un petit astéroïde est trop faible pour changer de forme : il reste un rocher bosselé ; un corps assez gros se comprime en boule. Être rond est l’une des conditions pour être une planète naine, avec le fait de tourner autour du Soleil et de ne pas être une lune. Les images du Very Large Telescope de l’ESO prises en 2017–2018 ont montré qu’Hygie est presque rond : il pourrait donc en être une, mais l’Union astronomique internationale ne l’a pas reclassé. Les astronomes pensent qu’un impact géant l’a jadis brisé et que ses morceaux se sont rassemblés en sphère.',
    ),
    faq: [
      {
        q: L('Is Hygiea a dwarf planet?', 'Hygie est-il une planète naine ?'),
        a: L(
          'Not officially: the International Astronomical Union decides, and it has not reclassified Hygiea. Ceres remains the only recognised dwarf planet of the asteroid belt.',
          'Pas officiellement : c’est l’Union astronomique internationale qui décide, et elle ne l’a pas reclassé. Cérès reste la seule planète naine reconnue de la ceinture d’astéroïdes.',
        ),
      },
      {
        q: L('What is the Hygiea family?', 'Qu’est-ce que la famille d’Hygie ?'),
        a: L(
          'A group of smaller asteroids on orbits like Hygiea’s: fragments thrown out by a giant impact on it long ago.',
          'Un groupe d’astéroïdes plus petits sur des orbites semblables à celle d’Hygie : des fragments projetés par un impact géant sur lui il y a longtemps.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:10-hygiea', follow: true, hideMissions: true },
    related: ['ceres', 'dwarf-planets', 'asteroids'],
  },
  {
    id: '704-interamnia',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:704-interamnia',
    slug: L('where-is-interamnia', 'ou-est-interamnia'),
    question: L('Where is Interamnia now?', 'Où est Interamnia ?'),
    lead: L(
      'Interamnia, the fifth-largest asteroid, orbits the Sun in the asteroid belt between Mars and Jupiter; its live distance is computed below.',
      'Interamnia, le cinquième plus gros astéroïde, tourne autour du Soleil dans la ceinture d’astéroïdes, entre Mars et Jupiter ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid Interamnia from the Earth and the Sun: a large, little-studied world that may contain ice.',
      'Distance en direct de l’astéroïde Interamnia à la Terre et au Soleil : un grand monde peu étudié qui pourrait contenir de la glace.',
    ),
    intro: L(
      'Interamnia, about 332 km across, is the largest asteroid after Ceres, Vesta, Pallas and Hygiea, yet one of the least studied. Vincenzo Cerulli discovered it on 2 October 1910. How can we guess what it is made of without visiting it? One clue is its density: its mass divided by its volume. Telescopes give its size, hence its volume; its mass comes from the tiny tugs its gravity gives other asteroids passing nearby. Rock is denser than ice, so a low density means a mix of rock with something lighter, or empty spaces inside. Interamnia’s density is low, and its surface shows minerals that formed in contact with water, which suggests that it may still hold ice.',
      'Interamnia, d’environ 332 km, est le plus gros astéroïde après Cérès, Vesta, Pallas et Hygie, et pourtant l’un des moins étudiés. Vincenzo Cerulli l’a découvert le 2 octobre 1910. Comment deviner de quoi il est fait sans y aller ? Un indice est sa densité : sa masse divisée par son volume. Les télescopes donnent sa taille, donc son volume ; sa masse se déduit des minuscules attractions que sa gravité exerce sur les astéroïdes qui passent près de lui. La roche est plus dense que la glace : une faible densité signale un mélange de roche et de matière plus légère, ou des vides à l’intérieur. La densité d’Interamnia est faible, et sa surface porte des minéraux formés au contact de l’eau, ce qui laisse penser qu’il contient peut-être encore de la glace.',
    ),
    faq: [
      {
        q: L('Where does the name Interamnia come from?', 'D’où vient le nom d’Interamnia ?'),
        a: L(
          'It is the Latin name of Teramo, the Italian town where Vincenzo Cerulli worked when he discovered it.',
          'C’est le nom latin de Teramo, la ville italienne où travaillait Vincenzo Cerulli quand il l’a découvert.',
        ),
      },
      {
        q: L('Has a spacecraft visited Interamnia?', 'Une sonde a-t-elle visité Interamnia ?'),
        a: L(
          'No: everything we know about it comes from telescopes.',
          'Non : tout ce que l’on sait de lui vient des télescopes.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:704-interamnia', follow: true, hideMissions: true },
    related: ['10-hygiea', 'ceres', 'asteroids'],
  },
  {
    id: '52-europa',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:52-europa',
    slug: L('where-is-asteroid-europa', 'ou-est-l-asteroide-europe'),
    question: L('Where is the asteroid Europa now?', 'Où est l’astéroïde Europe ?'),
    lead: L(
      'The asteroid Europa, one of the largest of the main belt, is not Jupiter’s moon of the same name; its live distance is computed below.',
      'L’astéroïde Europe, l’un des plus gros de la ceinture principale, n’est pas la lune de Jupiter du même nom ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid 52 Europa from the Earth and the Sun: a dark, carbon-rich body about 319 km across in the main belt.',
      'Distance en direct de l’astéroïde (52) Europe à la Terre et au Soleil : un corps sombre et riche en carbone d’environ 319 km dans la ceinture principale.',
    ),
    intro: L(
      'Hermann Goldschmidt, a painter who became an astronomer, discovered this asteroid from his balcony in Paris on 4 February 1858. About 319 km across and somewhat flattened, it is one of the largest asteroids. Astronomers sort asteroids by the colours of the sunlight they reflect, which reveal what their surface is made of. Europa is of type C: dark, rich in carbon compounds, reflecting only a small part of the light it receives. Type S asteroids are stony and brighter, type M ones may be metallic. C-type asteroids are thought to be among the least changed materials of the Solar System, close to the dark carbonaceous meteorites that sometimes fall on the Earth.',
      'Hermann Goldschmidt, un peintre devenu astronome, a découvert cet astéroïde depuis son balcon à Paris le 4 février 1858. D’environ 319 km et un peu aplati, c’est l’un des plus gros astéroïdes. Les astronomes classent les astéroïdes selon les couleurs de la lumière solaire qu’ils renvoient, qui trahissent la composition de leur surface. Europe est de type C : sombre, riche en composés du carbone, il ne renvoie qu’une petite partie de la lumière qu’il reçoit. Les astéroïdes de type S sont rocheux et plus clairs, ceux de type M sont peut-être métalliques. On pense que les astéroïdes de type C comptent parmi les matériaux les moins transformés du Système solaire, proches des météorites carbonées sombres qui tombent parfois sur la Terre.',
    ),
    faq: [
      {
        q: L(
          'Why does this asteroid share its name with a moon of Jupiter?',
          'Pourquoi cet astéroïde porte-t-il le nom d’une lune de Jupiter ?',
        ),
        a: L(
          'Both honour the same figure of Greek mythology, Europa. To avoid confusion, astronomers write the asteroid’s number before its name: 52 Europa.',
          'Tous deux honorent la même figure de la mythologie grecque, Europe. Pour éviter la confusion, les astronomes écrivent le numéro de l’astéroïde devant son nom : (52) Europe.',
        ),
      },
      {
        q: L('Has a spacecraft visited this asteroid?', 'Une sonde a-t-elle visité cet astéroïde ?'),
        a: L(
          'No: it has only been studied with telescopes.',
          'Non : il n’a été étudié qu’avec des télescopes.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:52-europa', follow: true, hideMissions: true },
    related: ['europa', 'asteroids', '511-davida'],
  },
  {
    id: '511-davida',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:511-davida',
    slug: L('where-is-davida', 'ou-est-davida'),
    question: L('Where is Davida now?', 'Où est Davida ?'),
    lead: L(
      'Davida, one of the largest and most massive asteroids, orbits the Sun in the asteroid belt between Mars and Jupiter; its live distance is computed below.',
      'Davida, l’un des astéroïdes les plus gros et les plus massifs, tourne autour du Soleil dans la ceinture d’astéroïdes, entre Mars et Jupiter ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid Davida from the Earth and the Sun: a dark, elongated body about 298 km across that spins in about 5 hours.',
      'Distance en direct de l’astéroïde Davida à la Terre et au Soleil : un corps sombre et allongé d’environ 298 km qui tourne sur lui-même en 5 heures environ.',
    ),
    intro: L(
      'Raymond Smith Dugan discovered Davida at Heidelberg on 30 May 1903. It is a dark body of carbon-rich rock, about 298 km across on average but clearly elongated. Seen from the Earth, even through a large telescope, most asteroids are only points of light. How can astronomers tell how fast one spins? They measure its brightness night after night. An elongated asteroid reflects more sunlight when we see its long side and less when it turns its end towards us, so its brightness rises and falls in a regular rhythm, called a light curve. For Davida, that rhythm repeats every 5.13 hours: a day on Davida is shorter than a school day.',
      'Raymond Smith Dugan a découvert Davida à Heidelberg le 30 mai 1903. C’est un corps sombre fait de roches riches en carbone, d’environ 298 km en moyenne mais nettement allongé. Vus de la Terre, même dans un grand télescope, la plupart des astéroïdes ne sont que des points lumineux. Comment savoir à quelle vitesse l’un d’eux tourne ? On mesure son éclat nuit après nuit. Un astéroïde allongé renvoie plus de lumière quand on voit son grand côté et moins quand il tourne son bout vers nous : son éclat monte et descend selon un rythme régulier, appelé courbe de lumière. Pour Davida, ce rythme se répète toutes les 5,13 heures : une journée sur Davida est plus courte qu’une journée d’école.',
    ),
    faq: [
      {
        q: L('Who is Davida named after?', 'D’où vient le nom de Davida ?'),
        a: L(
          'Raymond Smith Dugan named it after David Peck Todd, an astronomy professor at Amherst College in the United States.',
          'Raymond Smith Dugan l’a nommé en l’honneur de David Peck Todd, professeur d’astronomie au collège Amherst, aux États-Unis.',
        ),
      },
      {
        q: L('Why is Davida not round?', 'Pourquoi Davida n’est-il pas rond ?'),
        a: L(
          'Its gravity is too weak to squeeze its rock into a ball, so it keeps the irregular shape left by its history of collisions.',
          'Sa gravité est trop faible pour comprimer sa roche en boule : il garde la forme irrégulière que lui ont laissée ses collisions.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:511-davida', follow: true, hideMissions: true },
    related: ['52-europa', '10-hygiea', 'asteroids'],
  },
  {
    id: '87-sylvia',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:87-sylvia',
    slug: L('where-is-sylvia', 'ou-est-sylvia'),
    question: L('Where is Sylvia now?', 'Où est Sylvia ?'),
    lead: L(
      'Sylvia, a large asteroid of the outer belt, was the first asteroid known to have two moons; its live distance is computed below.',
      'Sylvia, un gros astéroïde de la partie externe de la ceinture, est le premier astéroïde connu pour avoir deux lunes ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid Sylvia from the Earth and the Sun: a dark body about 271 km across with two moons, Romulus and Remus.',
      'Distance en direct de l’astéroïde Sylvia à la Terre et au Soleil : un corps sombre d’environ 271 km accompagné de deux lunes, Romulus et Rémus.',
    ),
    intro: L(
      'Norman Pogson discovered Sylvia at Madras, now Chennai in India, on 16 May 1866. It is a dark asteroid about 271 km across in the outer part of the belt. Its first moon, Romulus, was found in 2001, and a second, Remus, in 2005. Moons are precious to astronomers because they let them weigh the asteroid: the heavier it is, the faster a moon must travel to stay in orbit at a given distance. From the size and period of a moon’s orbit, Kepler’s laws give the asteroid’s mass. Dividing it by Sylvia’s volume gives a surprisingly low density, which suggests a porous body, perhaps a pile of rubble with empty spaces inside.',
      'Norman Pogson a découvert Sylvia à Madras, aujourd’hui Chennai en Inde, le 16 mai 1866. C’est un astéroïde sombre d’environ 271 km dans la partie externe de la ceinture. Sa première lune, Romulus, a été trouvée en 2001, et une deuxième, Rémus, en 2005. Les lunes sont précieuses pour les astronomes, car elles permettent de peser l’astéroïde : plus il est lourd, plus une lune doit aller vite pour rester en orbite à une distance donnée. La taille et la durée de l’orbite d’une lune donnent, par les lois de Kepler, la masse de l’astéroïde. Divisée par le volume de Sylvia, elle donne une densité étonnamment faible, signe d’un corps poreux, peut-être un tas de débris parsemé de vides.',
    ),
    faq: [
      {
        q: L(
          'Why are its moons called Romulus and Remus?',
          'Pourquoi ses lunes s’appellent-elles Romulus et Rémus ?',
        ),
        a: L(
          'Sylvia is named after Rhea Silvia, who in Roman legend was the mother of the twins Romulus and Remus, the founders of Rome.',
          'Sylvia porte le nom de Rhea Silvia, qui, selon la légende romaine, était la mère des jumeaux Romulus et Rémus, fondateurs de Rome.',
        ),
      },
      {
        q: L('Can we see Sylvia’s moons?', 'Peut-on voir les lunes de Sylvia ?'),
        a: L(
          'Only with the largest telescopes, as faint dots next to the asteroid; they are far too small and close to it for amateur instruments.',
          'Seulement avec les plus grands télescopes, comme de faibles points à côté de l’astéroïde ; elles sont bien trop petites et trop proches de lui pour des instruments d’amateur.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:87-sylvia', follow: true, hideMissions: true },
    related: ['107-camilla', '65-cybele', 'asteroids'],
  },
  {
    id: '15-eunomia',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:15-eunomia',
    slug: L('where-is-eunomia', 'ou-est-eunomie'),
    question: L('Where is Eunomia now?', 'Où est Eunomie ?'),
    lead: L(
      'Eunomia, the largest stony asteroid, gives its name to a whole family of asteroids born from an ancient collision; its live distance is computed below.',
      'Eunomie, le plus gros astéroïde rocheux, donne son nom à toute une famille d’astéroïdes nés d’une ancienne collision ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid Eunomia from the Earth and the Sun: the largest stony asteroid, head of the Eunomia family.',
      'Distance en direct de l’astéroïde Eunomie à la Terre et au Soleil : le plus gros astéroïde rocheux, à la tête de la famille d’Eunomie.',
    ),
    intro: L(
      'Annibale de Gasparis discovered Eunomia in Naples on 29 July 1851. About 270 km across, elongated and irregular, it is the largest stony asteroid, of type S. It is also the largest member of a family. In the asteroid belt, a family is a group of asteroids whose orbits have nearly the same size, the same tilt and the same stretch, and whose surfaces have the same colours. They did not form that way by chance: long ago a violent collision broke a parent body, and its fragments went on around the Sun on neighbouring orbits. Eunomia is what remains of that parent. Families let astronomers look inside former asteroids, since their fragments show rock that was once deep within.',
      'Annibale de Gasparis a découvert Eunomie à Naples le 29 juillet 1851. D’environ 270 km, allongé et irrégulier, c’est le plus gros astéroïde rocheux, de type S. C’est aussi le plus gros membre d’une famille. Dans la ceinture d’astéroïdes, une famille est un groupe d’astéroïdes dont les orbites ont presque la même taille, la même inclinaison et le même allongement, et dont les surfaces ont les mêmes couleurs. Ce n’est pas un hasard : il y a longtemps, une collision violente a brisé un corps parent, et ses fragments ont continué autour du Soleil sur des orbites voisines. Eunomie est ce qui reste de ce parent. Les familles permettent de regarder à l’intérieur d’anciens astéroïdes, car leurs fragments montrent des roches qui étaient autrefois en profondeur.',
    ),
    faq: [
      {
        q: L('What is a stony (S-type) asteroid?', 'Qu’est-ce qu’un astéroïde rocheux (de type S) ?'),
        a: L(
          'An asteroid made mostly of silicate rock with some metal, brighter than the dark carbon-rich ones; most meteorites that fall on the Earth are of this kind of rock.',
          'Un astéroïde fait surtout de roches silicatées avec un peu de métal, plus clair que les astéroïdes sombres riches en carbone ; la plupart des météorites qui tombent sur la Terre sont de ce type de roche.',
        ),
      },
      {
        q: L('How long is a day on Eunomia?', 'Combien dure une journée sur Eunomie ?'),
        a: L(
          'It turns once on itself in about 6 hours and 5 minutes.',
          'Il fait un tour sur lui-même en 6 heures et 5 minutes environ.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:15-eunomia', follow: true, hideMissions: true },
    related: ['3-juno', '4-vesta', 'asteroids'],
  },
  {
    id: '31-euphrosyne',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:31-euphrosyne',
    slug: L('where-is-euphrosyne', 'ou-est-euphrosyne'),
    question: L('Where is Euphrosyne now?', 'Où est Euphrosyne ?'),
    lead: L(
      'Euphrosyne, a dark and nearly round asteroid, orbits the Sun on a steeply tilted path with a small moon; its live distance is computed below.',
      'Euphrosyne, un astéroïde sombre et presque rond, tourne autour du Soleil sur une trajectoire très inclinée avec une petite lune ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid Euphrosyne from the Earth and the Sun: a dark body about 268 km across with a small moon found in 2019.',
      'Distance en direct de l’astéroïde Euphrosyne à la Terre et au Soleil : un corps sombre d’environ 268 km avec une petite lune découverte en 2019.',
    ),
    intro: L(
      'James Ferguson discovered Euphrosyne at the US Naval Observatory in Washington on 1 September 1854. About 268 km across, dark and nearly round, it follows an orbit tilted by about 26° to the plane of the planets. In 2019, astronomers found a moon about 8 km across beside it. How can a telescope on the Earth see such a small object so far away? The air above us is always moving, and it blurs the image like the shimmer above a hot road. Large telescopes such as ESO’s Very Large Telescope use adaptive optics: a flexible mirror changes shape many times per second to cancel that shimmer, giving images almost as sharp as from space.',
      'James Ferguson a découvert Euphrosyne à l’Observatoire naval des États-Unis, à Washington, le 1er septembre 1854. D’environ 268 km, sombre et presque rond, il suit une orbite inclinée d’environ 26° sur le plan des planètes. En 2019, les astronomes ont trouvé à côté de lui une lune d’environ 8 km. Comment un télescope sur la Terre peut-il voir un objet si petit et si lointain ? L’air au-dessus de nous bouge sans cesse et brouille l’image, comme le miroitement au-dessus d’une route chaude. Les grands télescopes, comme le Very Large Telescope de l’ESO, utilisent l’optique adaptative : un miroir souple change de forme de nombreuses fois par seconde pour annuler ce miroitement, et donne des images presque aussi nettes que depuis l’espace.',
    ),
    faq: [
      {
        q: L('Does Euphrosyne’s moon have a name?', 'La lune d’Euphrosyne a-t-elle un nom ?'),
        a: L(
          'Not yet: it is known by its provisional designation, S/2019 (31) 1, which means the first moon of asteroid 31 found in 2019.',
          'Pas encore : on la désigne provisoirement S/2019 (31) 1, c’est-à-dire la première lune de l’astéroïde 31 trouvée en 2019.',
        ),
      },
      {
        q: L('Who was Euphrosyne?', 'Qui était Euphrosyne ?'),
        a: L(
          'In Greek mythology, one of the three Graces, the goddess of joy.',
          'Dans la mythologie grecque, l’une des trois Grâces, déesse de la joie.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:31-euphrosyne', follow: true, hideMissions: true },
    related: ['87-sylvia', '2-pallas', 'asteroids'],
  },
  {
    id: '65-cybele',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:65-cybele',
    slug: L('where-is-cybele', 'ou-est-cybele'),
    question: L('Where is Cybele now?', 'Où est Cybèle ?'),
    lead: L(
      'Cybele, a large dark asteroid of the outer belt, gives its name to the group of asteroids orbiting beyond a gap carved by Jupiter; its live distance is computed below.',
      'Cybèle, un gros astéroïde sombre de la partie externe de la ceinture, donne son nom au groupe d’astéroïdes qui orbitent au-delà d’un vide creusé par Jupiter ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid Cybele from the Earth and the Sun: a primitive dark body about 263 km across in the outer asteroid belt.',
      'Distance en direct de l’astéroïde Cybèle à la Terre et au Soleil : un corps sombre et primitif d’environ 263 km dans la partie externe de la ceinture.',
    ),
    intro: L(
      'Wilhelm Tempel discovered Cybele at Marseille on 8 March 1861. About 263 km across, dark and thought to be almost unchanged since the birth of the Solar System, it orbits in the outer asteroid belt. Here is the key idea: the belt has gaps, where almost no asteroid orbits. An asteroid in one of them would go around the Sun exactly twice while Jupiter goes around once, a 2:1 resonance. It would then meet Jupiter again and again at the same place in its orbit, and those repeated tugs, always in the same direction, would push it out of its path, like a swing pushed at the right moment. Cybele and its group orbit just beyond that gap.',
      'Wilhelm Tempel a découvert Cybèle à Marseille le 8 mars 1861. D’environ 263 km, sombre et considéré comme presque inchangé depuis la naissance du Système solaire, il orbite dans la partie externe de la ceinture d’astéroïdes. Voici l’idée clé : la ceinture a des vides, où presque aucun astéroïde ne tourne. Un astéroïde placé dans l’un d’eux ferait exactement deux tours du Soleil pendant que Jupiter en fait un : c’est une résonance 2:1. Il retrouverait alors Jupiter encore et encore au même endroit de son orbite, et ces attractions répétées, toujours dans le même sens, finiraient par l’écarter de sa route, comme une balançoire poussée au bon moment. Cybèle et son groupe orbitent juste au-delà de ce vide.',
    ),
    faq: [
      {
        q: L('Was Cybele always called Cybele?', 'Cybèle s’est-il toujours appelé ainsi ?'),
        a: L(
          'No: it was first named “Maximiliana” after a king of Bavaria, but astronomers rejected that modern name and chose Cybele, a goddess of mythology.',
          'Non : on l’a d’abord nommé « Maximiliana », d’après un roi de Bavière, mais les astronomes ont refusé ce nom moderne et choisi Cybèle, une déesse de la mythologie.',
        ),
      },
      {
        q: L(
          'What are these gaps in the asteroid belt called?',
          'Comment s’appellent ces vides de la ceinture d’astéroïdes ?',
        ),
        a: L(
          'The Kirkwood gaps, after the American astronomer Daniel Kirkwood, who explained them by Jupiter’s resonances in the 19th century.',
          'Les lacunes de Kirkwood, du nom de l’astronome américain Daniel Kirkwood, qui les a expliquées au XIXe siècle par les résonances avec Jupiter.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:65-cybele', follow: true, hideMissions: true },
    related: ['87-sylvia', '107-camilla', 'asteroids'],
  },
  {
    id: '624-hektor',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:624-hektor',
    slug: L('where-is-hektor', 'ou-est-hector'),
    question: L('Where is Hektor now?', 'Où est Hector ?'),
    lead: L(
      'Hektor, the largest Jupiter trojan, shares Jupiter’s orbit about 60° ahead of the planet; its live distance is computed below.',
      'Hector, le plus gros des troyens de Jupiter, partage l’orbite de Jupiter environ 60° en avant de la planète ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid Hektor from the Earth and the Sun: the largest Trojan asteroid, travelling ahead of Jupiter on its orbit.',
      'Distance en direct de l’astéroïde Hector à la Terre et au Soleil : le plus gros astéroïde troyen, qui voyage devant Jupiter sur son orbite.',
    ),
    intro: L(
      'August Kopff discovered Hektor at Heidelberg on 10 February 1907. It is a Trojan asteroid: it does not orbit in the main belt but on Jupiter’s own orbit, about 60° ahead of the planet. Why is it not pulled onto Jupiter? At that point, called L4, and at L5, 60° behind, the pulls of the Sun and of Jupiter combine so that a small body keeps the same place relative to the planet, going around the Sun with it once every 12 years or so. Thousands of Trojans gather there. Hektor is the largest, strongly elongated, about 400 km long, perhaps two lobes stuck together, and in 2006 the Keck telescope found a small moon beside it, Skamandrios.',
      'August Kopff a découvert Hector à Heidelberg le 10 février 1907. C’est un astéroïde troyen : il ne tourne pas dans la ceinture principale mais sur l’orbite même de Jupiter, environ 60° en avant de la planète. Pourquoi n’est-il pas attiré sur Jupiter ? En ce point, appelé L4, et en L5, 60° en arrière, les attractions du Soleil et de Jupiter se combinent pour qu’un petit corps garde la même place par rapport à la planète, en faisant avec elle le tour du Soleil en 12 ans environ. Des milliers de troyens s’y rassemblent. Hector est le plus gros, très allongé, d’environ 400 km de long, peut-être deux lobes collés, et en 2006 le télescope Keck lui a trouvé une petite lune, Skamandrios.',
    ),
    faq: [
      {
        q: L('Will a spacecraft visit Hektor?', 'Une sonde visitera-t-elle Hector ?'),
        a: L(
          'Not for now: NASA’s Lucy probe is visiting several smaller Trojans, but Hektor is not on its route.',
          'Pas pour l’instant : la sonde Lucy de la NASA visite plusieurs troyens plus petits, mais Hector n’est pas sur sa route.',
        ),
      },
      {
        q: L('Why are they called Trojans?', 'Pourquoi les appelle-t-on troyens ?'),
        a: L(
          'They are named after heroes of the Trojan War of Greek legend, such as Hector, the Trojan prince whose name this asteroid bears.',
          'Ils portent les noms de héros de la guerre de Troie de la légende grecque, comme Hector, le prince troyen dont cet astéroïde porte le nom.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:624-hektor', follow: true, hideMissions: true },
    related: ['lucy', 'jupiter', 'asteroids'],
  },
  {
    id: '3-juno',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:3-juno',
    slug: L('where-is-asteroid-juno', 'ou-est-l-asteroide-junon'),
    question: L('Where is the asteroid Juno now?', 'Où est l’astéroïde Junon ?'),
    lead: L(
      'Juno, the third asteroid ever discovered, was counted among the planets for decades; its live distance is computed below.',
      'Junon, le troisième astéroïde découvert, a été compté parmi les planètes pendant des décennies ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid 3 Juno from the Earth and the Sun: the third asteroid discovered, once counted as a planet.',
      'Distance en direct de l’astéroïde (3) Junon à la Terre et au Soleil : le troisième astéroïde découvert, autrefois compté parmi les planètes.',
    ),
    intro: L(
      'Karl Ludwig Harding discovered Juno on 1 September 1804, after Ceres and Pallas and before Vesta. At first these four bodies were simply added to the list of planets, and school books of the time named eleven planets. But from 1845 new ones were found one after another, all small and all between Mars and Jupiter. Astronomers understood that they formed a separate population and called them asteroids, “star-like”, because in a telescope they look like points, not discs. The same story was repeated in 2006 with Pluto, when similar bodies were found beyond Neptune. About 254 km across, Juno is one of the two largest stony asteroids.',
      'Karl Ludwig Harding a découvert Junon le 1er septembre 1804, après Cérès et Pallas et avant Vesta. Ces quatre corps ont d’abord été ajoutés à la liste des planètes, et les manuels de l’époque en comptaient onze. Mais à partir de 1845, on en a trouvé de nouveaux les uns après les autres, tous petits et tous entre Mars et Jupiter. Les astronomes ont compris qu’ils formaient une population à part et les ont appelés astéroïdes, « semblables à des étoiles », car au télescope ce sont des points et non des disques. La même histoire s’est répétée en 2006 avec Pluton, quand des corps semblables ont été trouvés au-delà de Neptune. D’environ 254 km, Junon est l’un des deux plus gros astéroïdes rocheux.',
    ),
    faq: [
      {
        q: L(
          'Is the asteroid Juno related to NASA’s Juno probe?',
          'L’astéroïde Junon a-t-il un lien avec la sonde Juno de la NASA ?',
        ),
        a: L(
          'Only by name: both honour the Roman goddess Juno, wife of Jupiter. The probe orbits Jupiter, not the asteroid.',
          'Seulement par le nom : tous deux honorent la déesse romaine Junon, épouse de Jupiter. La sonde tourne autour de Jupiter, pas de l’astéroïde.',
        ),
      },
      {
        q: L('Why is Juno numbered 3?', 'Pourquoi Junon porte-t-il le numéro 3 ?'),
        a: L(
          'The first asteroids were numbered in the order of their discovery: Ceres is 1, Pallas 2, Juno 3 and Vesta 4.',
          'Les premiers astéroïdes ont été numérotés dans l’ordre de leur découverte : Cérès porte le 1, Pallas le 2, Junon le 3 et Vesta le 4.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:3-juno', follow: true, hideMissions: true },
    related: ['2-pallas', '4-vesta', 'juno'],
  },
  {
    id: '451-patientia',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:451-patientia',
    slug: L('where-is-patientia', 'ou-est-patientia'),
    question: L('Where is Patientia now?', 'Où est Patientia ?'),
    lead: L(
      'Patientia, one of the largest asteroids yet little studied, orbits the Sun in the asteroid belt between Mars and Jupiter; its live distance is computed below.',
      'Patientia, l’un des plus gros astéroïdes et pourtant peu étudié, tourne autour du Soleil dans la ceinture d’astéroïdes, entre Mars et Jupiter ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid Patientia from the Earth and the Sun: a large, little-studied asteroid within reach of small telescopes.',
      'Distance en direct de l’astéroïde Patientia à la Terre et au Soleil : un gros astéroïde peu étudié, à la portée de petits télescopes.',
    ),
    intro: L(
      'Auguste Charlois discovered Patientia at Nice on 4 December 1899. About 254 km across, it turns once on itself every 9.7 hours. When is the best time to look for an asteroid? At opposition, when the Earth passes between the Sun and the asteroid. It is then opposite the Sun in our sky: it rises at sunset, stays up all night and is fully lit, and it is at its closest to us for that year. An opposition is favourable when it happens while the asteroid is also near the closest point of its own orbit to the Sun. Patientia then reaches magnitude 10.4: too faint for the naked eye, but within reach of a small telescope.',
      'Auguste Charlois a découvert Patientia à Nice le 4 décembre 1899. D’environ 254 km, il fait un tour sur lui-même en 9,7 heures. Quel est le meilleur moment pour chercher un astéroïde ? L’opposition, quand la Terre passe entre le Soleil et l’astéroïde. Il est alors à l’opposé du Soleil dans notre ciel : il se lève au coucher du Soleil, reste visible toute la nuit, est entièrement éclairé, et se trouve au plus près de nous pour l’année. Une opposition est favorable quand elle a lieu alors que l’astéroïde est aussi près du point de son orbite le plus proche du Soleil. Patientia atteint alors la magnitude 10,4 : trop faible pour l’œil nu, mais à la portée d’un petit télescope.',
    ),
    faq: [
      {
        q: L('What does Patientia mean?', 'Que signifie Patientia ?'),
        a: L('It is Latin for “patience”.', 'C’est le mot latin pour « patience ».'),
      },
      {
        q: L(
          'How do you recognise an asteroid in a telescope?',
          'Comment reconnaître un astéroïde au télescope ?',
        ),
        a: L(
          'It looks like a faint star; with a star chart, you notice that it has moved against the other stars from one night to the next.',
          'Il ressemble à une étoile faible ; avec une carte du ciel, on remarque qu’il s’est déplacé par rapport aux autres étoiles d’une nuit à l’autre.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:451-patientia', follow: true, hideMissions: true },
    related: ['asteroids', 'planets-tonight', '4-vesta'],
  },
  {
    id: '107-camilla',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:107-camilla',
    slug: L('where-is-camilla', 'ou-est-camille'),
    question: L('Where is Camilla now?', 'Où est Camille ?'),
    lead: L(
      'Camilla, a large dark asteroid of the outer belt, has two small moons, making it a triple system; its live distance is computed below.',
      'Camille, un gros astéroïde sombre de la partie externe de la ceinture, a deux petites lunes et forme ainsi un système triple ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid Camilla from the Earth and the Sun: a dark body about 254 km across with two small moons.',
      'Distance en direct de l’astéroïde Camille à la Terre et au Soleil : un corps sombre d’environ 254 km accompagné de deux petites lunes.',
    ),
    intro: L(
      'Norman Pogson discovered Camilla at Madras, now Chennai in India, on 17 November 1868. About 254 km across, dark and elongated, it orbits in the outer asteroid belt with the Cybele group and spins quickly, once every 4.8 hours. It has two small moons, found in 2001 and 2016, about 13 km and 4 km across, which makes it a triple system. Where do such moons come from? Astronomers think that most moons of large asteroids formed after an impact: a collision threw debris into space, and some of it stayed in orbit and gathered into small bodies. Studying these moons therefore tells us about the collisions that shaped the asteroid belt.',
      'Norman Pogson a découvert Camille à Madras, aujourd’hui Chennai en Inde, le 17 novembre 1868. D’environ 254 km, sombre et allongé, il orbite dans la partie externe de la ceinture avec le groupe de Cybèle et tourne vite sur lui-même, en 4,8 heures. Il a deux petites lunes, trouvées en 2001 et 2016, d’environ 13 km et 4 km : c’est un système triple. D’où viennent de telles lunes ? Les astronomes pensent que la plupart des lunes des gros astéroïdes sont nées d’un impact : une collision a projeté des débris dans l’espace, dont une partie est restée en orbite et s’est rassemblée en petits corps. Étudier ces lunes renseigne donc sur les collisions qui ont façonné la ceinture d’astéroïdes.',
    ),
    faq: [
      {
        q: L('Do Camilla’s moons have names?', 'Les lunes de Camille ont-elles un nom ?'),
        a: L(
          'Not yet: they are known by their provisional designations, S/2001 (107) 1 and S/2016 (107) 1.',
          'Pas encore : on les désigne provisoirement S/2001 (107) 1 et S/2016 (107) 1.',
        ),
      },
      {
        q: L('Are asteroids with moons rare?', 'Les astéroïdes à lunes sont-ils rares ?'),
        a: L(
          'No: hundreds are known, from small near-Earth asteroids such as Didymos to large ones such as Sylvia and Camilla.',
          'Non : on en connaît des centaines, des petits géocroiseurs comme Didymos aux gros astéroïdes comme Sylvia et Camille.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:107-camilla', follow: true, hideMissions: true },
    related: ['87-sylvia', '65-cybele', 'asteroids'],
  },
];
