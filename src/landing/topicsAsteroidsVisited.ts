/** Guide pages of the asteroids visited by spacecraft: flybys, orbiters, landings and sample returns. */
import type { Topic } from './topics';

const L = (en: string, fr: string): { en: string; fr: string } => ({ en, fr });

export const VISITED_ASTEROID_TOPICS: readonly Topic[] = [
  {
    id: '21-lutetia',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:21-lutetia',
    slug: L('where-is-lutetia', 'ou-est-lutece'),
    question: L('Where is the asteroid Lutetia now?', 'Où est l’astéroïde Lutèce ?'),
    lead: L(
      'Lutetia, a main-belt asteroid about 121 km long, was photographed up close by ESA’s Rosetta in 2010; its live distance is computed below.',
      'Lutèce, un astéroïde de la ceinture principale d’environ 121 km de long, a été photographié de près par la sonde Rosetta de l’ESA en 2010 ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid Lutetia from the Sun and the Earth: the large, ancient asteroid that ESA’s Rosetta flew past in 2010.',
      'Distance en direct de l’astéroïde Lutèce au Soleil et à la Terre : le grand astéroïde très ancien survolé par la sonde Rosetta de l’ESA en 2010.',
    ),
    intro: L(
      'On 10 July 2010, ESA’s Rosetta, on its way to comet 67P/Churyumov–Gerasimenko, passed about 3,160 km from Lutetia and photographed a body about 121 km long, the largest asteroid seen up close by a spacecraft at the time. Its surface is crowded with craters, and craters work like a clock: impacts pile up over time, so the more craters a surface has, the older it is. Lutetia has been battered for billions of years, which makes it a leftover from the early solar system, one of the building blocks that never became part of a planet. Hermann Goldschmidt discovered it from Paris in 1852 and gave it the Latin name of his city.',
      'Le 10 juillet 2010, la sonde Rosetta de l’ESA, en route vers la comète 67P/Tchourioumov-Guérassimenko, est passée à environ 3 160 km de Lutèce et a photographié un corps d’environ 121 km de long, le plus gros astéroïde observé de près par une sonde à l’époque. Sa surface est criblée de cratères, et les cratères fonctionnent comme une horloge : les impacts s’accumulent avec le temps, si bien que plus une surface en compte, plus elle est ancienne. Lutèce est bombardé depuis des milliards d’années : c’est un vestige des débuts du système solaire, l’une des briques qui ne sont jamais devenues une partie d’une planète. Hermann Goldschmidt l’a découvert depuis Paris en 1852 et lui a donné le nom latin de sa ville.',
    ),
    faq: [
      {
        q: L('Why did Rosetta fly past Lutetia?', 'Pourquoi Rosetta a-t-elle survolé Lutèce ?'),
        a: L(
          'Its long route to comet 67P crossed the asteroid belt, so the team chose a path passing near Lutetia, and near the smaller Šteins in 2008: extra science on the way.',
          'Sa longue route vers la comète 67P traversait la ceinture d’astéroïdes ; l’équipe a donc choisi une trajectoire passant près de Lutèce, et près du petit Šteins en 2008 : de la science en plus, en chemin.',
        ),
      },
      {
        q: L('Why is it called Lutetia?', 'Pourquoi s’appelle-t-il Lutèce ?'),
        a: L(
          'Lutetia was the Roman name of Paris, where Hermann Goldschmidt, a painter and amateur astronomer, found it from his home.',
          'Lutèce était le nom romain de Paris, où Hermann Goldschmidt, peintre et astronome amateur, l’a découvert depuis chez lui.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:21-lutetia', follow: true, hideMissions: true },
    related: ['2867-steins', 'churyumov-gerasimenko', 'asteroids'],
  },
  {
    id: '243-ida',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:243-ida',
    slug: L('where-is-ida', 'ou-est-ida'),
    question: L('Where is the asteroid Ida now?', 'Où est l’astéroïde Ida ?'),
    lead: L(
      'Ida, a stony main-belt asteroid about 60 km long, is the first asteroid found to have a moon, Dactyl, seen by NASA’s Galileo in 1993; its live distance is computed below.',
      'Ida, un astéroïde rocheux de la ceinture principale d’environ 60 km de long, est le premier astéroïde chez qui on a découvert une lune, Dactyle, vue par la sonde Galileo de la NASA en 1993 ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid Ida from the Sun and the Earth, and Dactyl, the first moon found around an asteroid, by NASA’s Galileo.',
      'Distance en direct de l’astéroïde Ida au Soleil et à la Terre, et Dactyle, la première lune découverte autour d’un astéroïde, par Galileo.',
    ),
    intro: L(
      'On its way to Jupiter, NASA’s Galileo flew past Ida on 28 August 1993. Months later, as its pictures slowly reached the Earth, scientists noticed a tiny companion about 1.4 km across: Dactyl, the first moon ever found around an asteroid. A moon is a precious tool. How fast it circles depends on the mass of the body it orbits, so by following Dactyl scientists could weigh Ida; dividing that mass by Ida’s volume gave its density, a clue to what it is made of. Since then, telescopes and spacecraft have found moons around many other asteroids. Ida itself was discovered by Johann Palisa from Vienna in 1884.',
      'En route vers Jupiter, la sonde Galileo de la NASA a survolé Ida le 28 août 1993. Des mois plus tard, alors que ses images arrivaient lentement sur Terre, les scientifiques ont remarqué un minuscule compagnon d’environ 1,4 km : Dactyle, la première lune jamais découverte autour d’un astéroïde. Une lune est un outil précieux. Sa vitesse autour d’un corps dépend de la masse de celui-ci : en suivant Dactyle, les scientifiques ont pu peser Ida, puis, en divisant cette masse par son volume, obtenir sa densité, un indice de ce dont il est fait. Depuis, télescopes et sondes ont trouvé des lunes autour de nombreux autres astéroïdes. Ida a été découvert par Johann Palisa depuis Vienne en 1884.',
    ),
    faq: [
      {
        q: L('Where does the name Dactyl come from?', 'D’où vient le nom de Dactyle ?'),
        a: L(
          'In Greek myth, the Dactyls were small beings who lived on Mount Ida: a fitting name for the little companion of Ida.',
          'Dans la mythologie grecque, les Dactyles étaient de petits êtres qui vivaient sur le mont Ida : un nom tout trouvé pour le petit compagnon d’Ida.',
        ),
      },
      {
        q: L('How small is Dactyl next to Ida?', 'Dactyle est-il petit à côté d’Ida ?'),
        a: L(
          'Very: about 1.4 km across against about 60 km long for Ida. If Ida were a car, Dactyl would be a ball about 10 cm wide.',
          'Très : environ 1,4 km contre environ 60 km de long pour Ida. Si Ida était une voiture, Dactyle serait une balle d’environ 10 cm.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:243-ida', follow: true, hideMissions: true },
    related: ['951-gaspra', 'jupiter', 'asteroids'],
  },
  {
    id: '253-mathilde',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:253-mathilde',
    slug: L('where-is-mathilde', 'ou-est-mathilde'),
    question: L('Where is the asteroid Mathilde now?', 'Où est l’astéroïde Mathilde ?'),
    lead: L(
      'Mathilde, a dark, carbon-rich main-belt asteroid about 66 km long, was visited by NASA’s NEAR Shoemaker in 1997; its live distance is computed below.',
      'Mathilde, un astéroïde sombre et riche en carbone de la ceinture principale, d’environ 66 km de long, a été visité par la sonde NEAR Shoemaker de la NASA en 1997 ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid Mathilde from the Sun and the Earth: a dark, porous, slowly turning asteroid seen by NASA’s NEAR Shoemaker.',
      'Distance en direct de l’astéroïde Mathilde au Soleil et à la Terre : un astéroïde sombre, poreux et lent, vu par la sonde NEAR Shoemaker.',
    ),
    intro: L(
      'On 27 June 1997, NASA’s NEAR Shoemaker, on its way to Eros, flew past Mathilde. The asteroid is very dark, reflecting only a few percent of the sunlight, because it is rich in carbon. As the probe went by, Mathilde’s gravity bent its path very slightly, and that bend gave the asteroid’s mass. Dividing the mass by the volume gave a surprise: Mathilde is only a little denser than water, much less than solid rock. It must be full of empty spaces, perhaps a pile of rubble held together by its own gravity. That would also explain its giant craters, almost as wide as Mathilde itself: a porous body absorbs a blow like foam instead of shattering.',
      'Le 27 juin 1997, la sonde NEAR Shoemaker de la NASA, en route vers Éros, a survolé Mathilde. L’astéroïde est très sombre, il ne renvoie que quelques pour cent de la lumière du Soleil, car il est riche en carbone. Au passage de la sonde, la gravité de Mathilde a très légèrement courbé sa trajectoire, et cette déviation a donné la masse de l’astéroïde. En divisant la masse par le volume, surprise : Mathilde est à peine plus dense que l’eau, bien moins que de la roche massive. Il doit être plein de vides, peut-être un amas de débris retenus par sa propre gravité. Cela expliquerait aussi ses cratères géants, presque aussi larges que lui : un corps poreux encaisse un choc comme de la mousse au lieu de voler en éclats.',
    ),
    faq: [
      {
        q: L('Why does Mathilde turn so slowly?', 'Pourquoi Mathilde tourne-t-il si lentement ?'),
        a: L(
          'Nobody knows for sure. It takes about 17.4 days to turn once, while most asteroids of its size turn in a few hours.',
          'Personne ne le sait avec certitude. Il met environ 17,4 jours à faire un tour sur lui-même, alors que la plupart des astéroïdes de sa taille tournent en quelques heures.',
        ),
      },
      {
        q: L('Who was Mathilde?', 'Qui était Mathilde ?'),
        a: L(
          'Johann Palisa discovered the asteroid from Vienna in 1885; it is thought to be named after Mathilde Loewy, the wife of an astronomer of the Paris Observatory.',
          'Johann Palisa a découvert l’astéroïde depuis Vienne en 1885 ; il porterait le nom de Mathilde Loewy, l’épouse d’un astronome de l’Observatoire de Paris.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:253-mathilde', follow: true, hideMissions: true },
    related: ['433-eros', '101955-bennu', 'asteroids'],
  },
  {
    id: '433-eros',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:433-eros',
    slug: L('where-is-eros', 'ou-est-eros'),
    question: L('Where is the asteroid Eros now?', 'Où est l’astéroïde Éros ?'),
    lead: L(
      'Eros, a near-Earth asteroid about 34 km long, is the first asteroid a spacecraft orbited and landed on, NASA’s NEAR Shoemaker in 2000 and 2001; its live distance is computed below.',
      'Éros, un astéroïde géocroiseur d’environ 34 km de long, est le premier astéroïde autour duquel une sonde s’est mise en orbite puis s’est posée, NEAR Shoemaker de la NASA en 2000 et 2001 ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the near-Earth asteroid Eros from the Sun and the Earth: the first asteroid orbited and landed on, by NASA’s NEAR Shoemaker.',
      'Distance en direct de l’astéroïde géocroiseur Éros au Soleil et à la Terre : le premier astéroïde où une sonde s’est mise en orbite puis posée.',
    ),
    intro: L(
      'Eros was the first near-Earth asteroid ever found, by Carl Gustav Witt in Berlin in 1898. Near-Earth asteroids are those whose orbit brings them closer to the Sun than 1.3 times the Earth’s distance; Eros does not cross the Earth’s orbit, but it comes near enough to be studied well from here. This stony, potato-shaped body about 34 km long became the target of NASA’s NEAR Shoemaker, which on 14 February 2000 became the first spacecraft to orbit an asteroid. For a year it mapped boulders, craters and long grooves. Then, on 12 February 2001, the team steered it gently down to the surface, although it had never been designed to land: it survived and sent data for about two more weeks.',
      'Éros a été le premier astéroïde géocroiseur découvert, par Carl Gustav Witt à Berlin en 1898. Les géocroiseurs sont les astéroïdes dont l’orbite les amène plus près du Soleil que 1,3 fois la distance de la Terre ; Éros ne croise pas l’orbite terrestre, mais il s’en approche assez pour être bien étudié d’ici. Ce corps rocheux en forme de pomme de terre, d’environ 34 km de long, a été la cible de la sonde NEAR Shoemaker de la NASA, qui est devenue le 14 février 2000 la première sonde en orbite autour d’un astéroïde. Pendant un an, elle a cartographié blocs, cratères et longs sillons. Puis, le 12 février 2001, l’équipe l’a fait descendre doucement jusqu’à la surface, alors qu’elle n’avait pas été conçue pour se poser : elle a survécu et a encore envoyé des données pendant environ deux semaines.',
    ),
    faq: [
      {
        q: L(
          'How did Eros help measure the solar system?',
          'Comment Éros a-t-il aidé à mesurer le système solaire ?',
        ),
        a: L(
          'When it passed close to the Earth around 1900 and 1931, astronomers measured its position from observatories far apart; the small shift gave its distance and, from it, the Earth’s distance from the Sun more precisely than before.',
          'Lors de ses passages près de la Terre vers 1900 et 1931, des astronomes ont mesuré sa position depuis des observatoires éloignés ; le petit décalage a donné sa distance et, de là, la distance Terre–Soleil plus précisément qu’auparavant.',
        ),
      },
      {
        q: L('Is Eros a danger to the Earth?', 'Éros menace-t-il la Terre ?'),
        a: L(
          'No: it is one of the largest near-Earth asteroids, but its orbit does not cross the Earth’s today.',
          'Non : c’est l’un des plus gros géocroiseurs, mais son orbite ne croise pas celle de la Terre aujourd’hui.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:433-eros', follow: true, hideMissions: true },
    related: ['253-mathilde', '25143-itokawa', 'asteroids'],
  },
  {
    id: '951-gaspra',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:951-gaspra',
    slug: L('where-is-gaspra', 'ou-est-gaspra'),
    question: L('Where is the asteroid Gaspra now?', 'Où est l’astéroïde Gaspra ?'),
    lead: L(
      'Gaspra, a stony main-belt asteroid about 18 km long, is the first asteroid ever visited by a spacecraft, NASA’s Galileo in 1991; its live distance is computed below.',
      'Gaspra, un astéroïde rocheux de la ceinture principale d’environ 18 km de long, est le premier astéroïde visité par une sonde, Galileo de la NASA en 1991 ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid Gaspra from the Sun and the Earth: the first asteroid seen up close, by NASA’s Galileo on its way to Jupiter.',
      'Distance en direct de l’astéroïde Gaspra au Soleil et à la Terre : le premier astéroïde vu de près, par la sonde Galileo en route vers Jupiter.',
    ),
    intro: L(
      'On 29 October 1991, NASA’s Galileo, on its long road to Jupiter, passed about 1,600 km from Gaspra and took the first close-up pictures of an asteroid. Until then, asteroids were only points of light in telescopes. Gaspra turned out to be an irregular stony block about 18 km long, covered with many small craters but few large ones. Large impacts are rare, so a surface needs a long time to collect large craters: their absence tells scientists that Gaspra’s surface is fairly young, perhaps because Gaspra is a fragment broken off a larger body in a collision. Grigory Neujmin discovered it from Simeiz, in Crimea, in 1916.',
      'Le 29 octobre 1991, la sonde Galileo de la NASA, sur sa longue route vers Jupiter, est passée à environ 1 600 km de Gaspra et a pris les premières images rapprochées d’un astéroïde. Jusque-là, les astéroïdes n’étaient que des points lumineux dans les télescopes. Gaspra s’est révélé être un bloc rocheux irrégulier d’environ 18 km de long, couvert de nombreux petits cratères mais de peu de grands. Les gros impacts sont rares : une surface met longtemps à accumuler de grands cratères. Leur absence indique aux scientifiques que la surface de Gaspra est assez jeune, peut-être parce que Gaspra est un fragment arraché à un corps plus gros lors d’une collision. Grigori Neujmin l’a découvert depuis Simeïz, en Crimée, en 1916.',
    ),
    faq: [
      {
        q: L('Why did Galileo visit asteroids?', 'Pourquoi Galileo a-t-elle visité des astéroïdes ?'),
        a: L(
          'Its route to Jupiter crossed the asteroid belt twice, so the team planned it to pass Gaspra in 1991 and Ida in 1993.',
          'Sa route vers Jupiter traversait deux fois la ceinture d’astéroïdes ; l’équipe l’a donc fait passer près de Gaspra en 1991 et d’Ida en 1993.',
        ),
      },
      {
        q: L('Where does the name Gaspra come from?', 'D’où vient le nom de Gaspra ?'),
        a: L(
          'From Gaspra, a seaside resort in Crimea, close to the observatory where the asteroid was discovered.',
          'De Gaspra, une station balnéaire de Crimée, proche de l’observatoire où l’astéroïde a été découvert.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:951-gaspra', follow: true, hideMissions: true },
    related: ['243-ida', 'jupiter', 'asteroids'],
  },
  {
    id: '2867-steins',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:2867-steins',
    slug: L('where-is-steins', 'ou-est-steins'),
    question: L('Where is the asteroid Šteins now?', 'Où est l’astéroïde Šteins ?'),
    lead: L(
      'Šteins, a small, bright main-belt asteroid shaped like a cut diamond, was visited by ESA’s Rosetta in 2008; its live distance is computed below.',
      'Šteins, un petit astéroïde clair de la ceinture principale en forme de diamant taillé, a été visité par la sonde Rosetta de l’ESA en 2008 ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid Šteins from the Sun and the Earth: a rare, bright E-type asteroid that ESA’s Rosetta flew past in 2008.',
      'Distance en direct de l’astéroïde Šteins au Soleil et à la Terre : un astéroïde de type E, rare et clair, survolé par la sonde Rosetta en 2008.',
    ),
    intro: L(
      'On 5 September 2008, ESA’s Rosetta, on its way to comet 67P, flew about 800 km from Šteins, a small asteroid about 6.8 km wide, shaped like a cut diamond, with a crater about 2 km wide at its south pole. Astronomers sort asteroids by the light they reflect, with letters: C types are dark and rich in carbon, S types are stony, M types look metallic. Šteins is an E type, a rare kind that is very bright because it reflects much of the sunlight, probably thanks to a pale mineral called enstatite. Seeing one up close helped link these telescope colours to real surfaces. Nikolai Chernykh discovered it in Crimea in 1969; it honours the Latvian astronomer Kārlis Šteins.',
      'Le 5 septembre 2008, la sonde Rosetta de l’ESA, en route vers la comète 67P, est passée à environ 800 km de Šteins, un petit astéroïde d’environ 6,8 km de large, en forme de diamant taillé, avec un cratère d’environ 2 km au pôle Sud. Les astronomes classent les astéroïdes selon la lumière qu’ils renvoient, avec des lettres : les types C sont sombres et riches en carbone, les types S rocheux, les types M d’aspect métallique. Šteins est de type E, une espèce rare et très claire qui renvoie une grande part de la lumière du Soleil, sans doute grâce à un minéral pâle, l’enstatite. En voir un de près a aidé à relier ces couleurs vues au télescope à de vraies surfaces. Nikolaï Tchernykh l’a découvert en Crimée en 1969 ; il honore l’astronome letton Kārlis Šteins.',
    ),
    faq: [
      {
        q: L('How do you say Šteins?', 'Comment prononce-t-on Šteins ?'),
        a: L(
          'Roughly “shtayns”: in Latvian, the letter Š sounds like “sh”.',
          'À peu près « chtéïnss » : en letton, la lettre Š se prononce « ch ».',
        ),
      },
      {
        q: L('Did Rosetta visit other asteroids?', 'Rosetta a-t-elle visité d’autres astéroïdes ?'),
        a: L(
          'Yes: the much larger Lutetia in 2010, before reaching comet 67P in 2014.',
          'Oui : Lutèce, bien plus gros, en 2010, avant d’atteindre la comète 67P en 2014.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:2867-steins', follow: true, hideMissions: true },
    related: ['21-lutetia', 'churyumov-gerasimenko', 'asteroids'],
  },
  {
    id: '4179-toutatis',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:4179-toutatis',
    slug: L('where-is-toutatis', 'ou-est-toutatis'),
    question: L('Where is the asteroid Toutatis now?', 'Où est l’astéroïde Toutatis ?'),
    lead: L(
      'Toutatis, an elongated near-Earth asteroid that tumbles instead of spinning, was visited by China’s Chang’e 2 in 2012; its live distance is computed below.',
      'Toutatis, un astéroïde géocroiseur allongé qui culbute au lieu de tourner, a été visité par la sonde chinoise Chang’e 2 en 2012 ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the near-Earth asteroid Toutatis from the Sun and the Earth: a tumbling asteroid mapped by radar and seen by China’s Chang’e 2.',
      'Distance en direct de l’astéroïde géocroiseur Toutatis au Soleil et à la Terre : un astéroïde qui culbute, cartographié au radar et vu par Chang’e 2.',
    ),
    intro: L(
      'Most asteroids spin around one axis, like a top. Toutatis does not: it tumbles, turning around one axis while that axis itself slowly swings around, so the asteroid never shows the same face in the same way twice. This elongated near-Earth asteroid, about 4.5 km long, was discovered by Christian Pollas at Caussols, in France, in 1989, and named after a Gaulish god, the one the heroes of the Asterix comics swear by. During its close passes, radar antennas on the Earth mapped its shape. Then China’s Chang’e 2, after finishing its work at the Moon, flew close past it on 13 December 2012 and photographed it: the first visit of an asteroid by a Chinese probe.',
      'La plupart des astéroïdes tournent autour d’un axe, comme une toupie. Pas Toutatis : il culbute, tournant autour d’un axe qui lui-même pivote lentement, si bien qu’il ne montre jamais deux fois la même face de la même façon. Cet astéroïde géocroiseur allongé, d’environ 4,5 km de long, a été découvert par Christian Pollas à Caussols, en France, en 1989, et nommé d’après un dieu gaulois, celui que jurent les héros d’Astérix. Lors de ses passages rapprochés, des antennes radar terrestres ont cartographié sa forme. Puis la sonde chinoise Chang’e 2, après avoir terminé son travail autour de la Lune, l’a survolé de très près le 13 décembre 2012 et l’a photographié : la première visite d’un astéroïde par une sonde chinoise.',
    ),
    faq: [
      {
        q: L('How can radar see an asteroid?', 'Comment un radar peut-il voir un astéroïde ?'),
        a: L(
          'A large antenna sends radio waves towards it and records the echo; the delay and the change in pitch of the echo reveal its shape and how it turns.',
          'Une grande antenne lui envoie des ondes radio et enregistre l’écho ; le retard et le changement de fréquence de l’écho révèlent sa forme et sa rotation.',
        ),
      },
      {
        q: L('Could Toutatis hit the Earth?', 'Toutatis pourrait-il percuter la Terre ?'),
        a: L(
          'It passes fairly close from time to time, but its orbit is very well known and no impact is predicted.',
          'Il passe assez près de temps en temps, mais son orbite est très bien connue et aucun impact n’est prévu.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:4179-toutatis', follow: true, hideMissions: true },
    related: ['433-eros', '25143-itokawa', 'asteroids'],
  },
  {
    id: '5535-annefrank',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:5535-annefrank',
    slug: L('where-is-annefrank', 'ou-est-annefrank'),
    question: L('Where is the asteroid Annefrank now?', 'Où est l’astéroïde Annefrank ?'),
    lead: L(
      'Annefrank, a small stony main-belt asteroid about 6.6 km long, was photographed by NASA’s Stardust in 2002; its live distance is computed below.',
      'Annefrank, un petit astéroïde rocheux de la ceinture principale d’environ 6,6 km de long, a été photographié par la sonde Stardust de la NASA en 2002 ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid Annefrank from the Sun and the Earth, photographed by NASA’s Stardust in 2002 before its comet encounter.',
      'Distance en direct de l’astéroïde Annefrank au Soleil et à la Terre, photographié par la sonde Stardust en 2002 avant sa rencontre avec une comète.',
    ),
    intro: L(
      'On 2 November 2002, NASA’s Stardust passed about 3,080 km from Annefrank and showed an irregular stony asteroid about 6.6 km long. The flyby was a rehearsal: the team practised following a small object at high speed before the real target, comet Wild 2, whose dust Stardust collected in 2004 and brought back to the Earth. Annefrank also shows how asteroids get their names. Once a new asteroid’s orbit is known well enough, it receives a number, and its discoverer may propose a name, which a committee of the International Astronomical Union approves. Karl Reinmuth found this one from Heidelberg in 1942; it was named after Anne Frank, the young diarist who died in a Nazi camp.',
      'Le 2 novembre 2002, la sonde Stardust de la NASA est passée à environ 3 080 km d’Annefrank et a montré un astéroïde rocheux irrégulier d’environ 6,6 km de long. Ce survol était une répétition : l’équipe s’est entraînée à suivre un petit objet à grande vitesse avant la vraie cible, la comète Wild 2, dont Stardust a recueilli des poussières en 2004 et les a rapportées sur Terre. Annefrank montre aussi comment les astéroïdes reçoivent leur nom. Quand l’orbite d’un nouvel astéroïde est assez bien connue, il reçoit un numéro, et son découvreur peut proposer un nom, qu’un comité de l’Union astronomique internationale approuve. Karl Reinmuth a trouvé celui-ci depuis Heidelberg en 1942 ; il a été nommé d’après Anne Frank, la jeune autrice du célèbre journal, morte dans un camp nazi.',
    ),
    faq: [
      {
        q: L('What did Stardust bring back?', 'Qu’a rapporté Stardust ?'),
        a: L(
          'Dust from comet Wild 2, caught in aerogel, an extremely light foam, and returned in a capsule that landed in Utah in January 2006.',
          'Des poussières de la comète Wild 2, piégées dans de l’aérogel, une mousse extrêmement légère, et rapportées dans une capsule qui s’est posée dans l’Utah en janvier 2006.',
        ),
      },
      {
        q: L('Why is the name written in one word?', 'Pourquoi le nom est-il écrit en un seul mot ?'),
        a: L(
          'Asteroid names are usually a single word, so the first name and surname are joined: Annefrank, like Donaldjohanson.',
          'Les noms d’astéroïdes tiennent en général en un seul mot : le prénom et le nom sont donc accolés, Annefrank, comme Donaldjohanson.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:5535-annefrank', follow: true, hideMissions: true },
    related: ['comets', '9969-braille', 'asteroids'],
  },
  {
    id: '9969-braille',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:9969-braille',
    slug: L('where-is-braille', 'ou-est-braille'),
    question: L('Where is the asteroid Braille now?', 'Où est l’astéroïde Braille ?'),
    lead: L(
      'Braille, an asteroid about 2 km long whose orbit crosses that of Mars, was flown past by NASA’s Deep Space 1 in 1999; its live distance is computed below.',
      'Braille, un astéroïde d’environ 2 km de long dont l’orbite croise celle de Mars, a été survolé par la sonde Deep Space 1 de la NASA en 1999 ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid Braille from the Sun and the Earth, flown past at 26 km by NASA’s Deep Space 1, the probe that tested the ion engine.',
      'Distance en direct de l’astéroïde Braille au Soleil et à la Terre, survolé à 26 km par Deep Space 1, la sonde qui a testé le moteur ionique.',
    ),
    intro: L(
      'NASA’s Deep Space 1 was a test mission for new technology, above all an ion engine. Instead of burning fuel, such an engine uses electricity from solar panels to shoot out charged atoms very fast. Its push is tiny, about the weight of a sheet of paper, but it can last for months and, in the end, gives much more speed for the same fuel than a chemical rocket. On 29 July 1999 the probe passed only 26 km from Braille, but its camera lost track of the asteroid during the approach and the close-up images were missed; only more distant views came back. Braille was discovered at Palomar by Eleanor Helin and Kenneth Lawrence in 1992.',
      'La sonde Deep Space 1 de la NASA était une mission d’essai de nouvelles technologies, avant tout un moteur ionique. Au lieu de brûler du carburant, un tel moteur utilise l’électricité de panneaux solaires pour éjecter à très grande vitesse des atomes chargés. Sa poussée est minuscule, à peu près le poids d’une feuille de papier, mais elle peut durer des mois et, au bout du compte, donne bien plus de vitesse pour le même carburant qu’une fusée chimique. Le 29 juillet 1999, la sonde est passée à seulement 26 km de Braille, mais sa caméra en a perdu la trace pendant l’approche et les images rapprochées ont été manquées ; seules des vues plus lointaines sont arrivées. Braille a été découvert au mont Palomar par Eleanor Helin et Kenneth Lawrence en 1992.',
    ),
    faq: [
      {
        q: L('What is a Mars-crosser?', 'Qu’est-ce qu’un astéroïde aréocroiseur ?'),
        a: L(
          'An asteroid whose orbit crosses the orbit of Mars without coming as close to the Sun as the near-Earth asteroids do.',
          'Un astéroïde dont l’orbite croise celle de Mars sans s’approcher du Soleil autant que les géocroiseurs.',
        ),
      },
      {
        q: L('Why is it named after Louis Braille?', 'Pourquoi porte-t-il le nom de Louis Braille ?'),
        a: L(
          'To honour the Frenchman who, blind from childhood, invented the raised-dot writing that blind people read with their fingers.',
          'Pour honorer le Français qui, aveugle depuis l’enfance, a inventé l’écriture en points en relief que les personnes aveugles lisent du bout des doigts.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:9969-braille', follow: true, hideMissions: true },
    related: ['mars-distance', '5535-annefrank', 'asteroids'],
  },
  {
    id: '25143-itokawa',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:25143-itokawa',
    slug: L('where-is-itokawa', 'ou-est-itokawa'),
    question: L('Where is the asteroid Itokawa now?', 'Où est l’astéroïde Itokawa ?'),
    lead: L(
      'Itokawa, a peanut-shaped near-Earth asteroid about 535 m long, gave the first grains ever brought back from an asteroid, by JAXA’s Hayabusa in 2010; its live distance is computed below.',
      'Itokawa, un astéroïde géocroiseur en forme d’arachide d’environ 535 m de long, a fourni les premiers grains jamais rapportés d’un astéroïde, par la sonde Hayabusa de la JAXA en 2010 ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid Itokawa from the Sun and the Earth: a rubble pile whose grains JAXA’s Hayabusa brought back in 2010.',
      'Distance en direct de l’astéroïde Itokawa au Soleil et à la Terre : un amas de débris dont la sonde Hayabusa de la JAXA a rapporté des grains en 2010.',
    ),
    intro: L(
      'When JAXA’s Hayabusa reached Itokawa in 2005, it did not find a solid rock. This small near-Earth asteroid is a rubble pile: boulders, pebbles and gravel loosely held together by very weak gravity, with smooth areas of gravel and rough fields of boulders. Many small asteroids are probably built like this, from pieces of a larger body shattered in a collision that drifted back together. Hayabusa touched down in November 2005. Despite engine failures and weeks without contact, it struggled home, and its capsule landed in Australia on 13 June 2010 with the first grains ever collected from an asteroid. They matched the most common meteorites found on the Earth, showing that those come from stony asteroids like Itokawa.',
      'Quand la sonde Hayabusa de la JAXA a atteint Itokawa en 2005, elle n’a pas trouvé un rocher massif. Ce petit astéroïde géocroiseur est un amas de débris : des blocs, des cailloux et du gravier retenus par une très faible gravité, avec des zones lisses de gravier et des champs de blocs accidentés. Beaucoup de petits astéroïdes sont sans doute bâtis ainsi, avec les morceaux d’un corps plus gros brisé par une collision, qui se sont rassemblés. Hayabusa s’y est posée en novembre 2005. Malgré des pannes de moteur et des semaines sans contact, elle est péniblement rentrée, et sa capsule s’est posée en Australie le 13 juin 2010 avec les premiers grains jamais prélevés sur un astéroïde. Ils correspondaient aux météorites les plus courantes trouvées sur Terre, signe que celles-ci viennent d’astéroïdes rocheux comme Itokawa.',
    ),
    faq: [
      {
        q: L('How much did Hayabusa bring back?', 'Combien Hayabusa a-t-elle rapporté ?'),
        a: L(
          'About 1,500 tiny grains, most thinner than a hair: very little, but enough for laboratories to study them grain by grain.',
          'Environ 1 500 grains minuscules, la plupart plus fins qu’un cheveu : très peu, mais assez pour que les laboratoires les étudient grain par grain.',
        ),
      },
      {
        q: L('How weak is Itokawa’s gravity?', 'La gravité d’Itokawa est-elle très faible ?'),
        a: L(
          'So weak that a ball thrown gently by hand would escape into space and never fall back.',
          'Si faible qu’une balle lancée doucement à la main s’échapperait dans l’espace sans jamais retomber.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:25143-itokawa', follow: true, hideMissions: true },
    related: ['162173-ryugu', 'hayabusa2', 'asteroids'],
  },
  {
    id: '162173-ryugu',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:162173-ryugu',
    slug: L('where-is-ryugu', 'ou-est-ryugu'),
    question: L('Where is the asteroid Ryugu now?', 'Où est l’astéroïde Ryugu ?'),
    lead: L(
      'Ryugu, a dark, carbon-rich near-Earth asteroid about 900 m across, was explored by JAXA’s Hayabusa2, which brought back 5.4 g of it in 2020; its live distance is computed below.',
      'Ryugu, un astéroïde géocroiseur sombre et riche en carbone d’environ 900 m, a été exploré par la sonde Hayabusa2 de la JAXA, qui en a rapporté 5,4 g en 2020 ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid Ryugu from the Sun and the Earth: the carbon-rich asteroid sampled by JAXA’s Hayabusa2, which dug a crater in it.',
      'Distance en direct de l’astéroïde Ryugu au Soleil et à la Terre : l’astéroïde riche en carbone échantillonné par Hayabusa2, qui y a creusé un cratère.',
    ),
    intro: L(
      'JAXA’s Hayabusa2 explored Ryugu, a dark asteroid shaped like a spinning top, in 2018–2019. It dropped small hopping rovers and the lander MASCOT, then fired a copper projectile into the ground to make an artificial crater. Why dig? Sunlight, the solar wind and tiny impacts slowly change the top layer of an asteroid; this is called space weathering. Material from below is fresher, closer to what the asteroid was made of at its birth. Hayabusa2 collected samples during two touchdowns, the second near its new crater, and its capsule brought 5.4 g to Australia on 6 December 2020. They contain water-bearing minerals and organic molecules, clues to how water and the ingredients of life reached the young Earth.',
      'La sonde Hayabusa2 de la JAXA a exploré Ryugu, un astéroïde sombre en forme de toupie, en 2018–2019. Elle y a largué de petits robots sauteurs et l’atterrisseur MASCOT, puis a tiré un projectile en cuivre dans le sol pour creuser un cratère artificiel. Pourquoi creuser ? La lumière du Soleil, le vent solaire et de minuscules impacts modifient lentement la couche superficielle d’un astéroïde ; c’est l’altération spatiale. La matière du dessous est plus fraîche, plus proche de ce dont l’astéroïde était fait à sa naissance. Hayabusa2 a prélevé des échantillons lors de deux contacts, le second près de son nouveau cratère, et sa capsule a rapporté 5,4 g en Australie le 6 décembre 2020. Ils contiennent des minéraux hydratés et des molécules organiques, des indices sur la façon dont l’eau et les ingrédients de la vie sont arrivés sur la jeune Terre.',
    ),
    faq: [
      {
        q: L('Why is Ryugu shaped like a spinning top?', 'Pourquoi Ryugu a-t-il la forme d’une toupie ?'),
        a: L(
          'Scientists think it once spun faster: loose rubble slid towards its equator and built up the ridge that circles it.',
          'Les scientifiques pensent qu’il a autrefois tourné plus vite : des débris se sont alors déplacés vers son équateur et ont formé le bourrelet qui en fait le tour.',
        ),
      },
      {
        q: L('What does the name Ryugu mean?', 'Que signifie le nom de Ryugu ?'),
        a: L(
          'It is the Dragon Palace of a Japanese folk tale, from which the fisherman Urashima Tarō brings back a mysterious box, like the probe bringing back its capsule.',
          'C’est le palais du Dragon d’un conte japonais, d’où le pêcheur Urashima Tarō rapporte une boîte mystérieuse, comme la sonde rapportant sa capsule.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:162173-ryugu', follow: true, hideMissions: true },
    related: ['hayabusa2', '101955-bennu', '25143-itokawa'],
  },
  {
    id: '101955-bennu',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:101955-bennu',
    slug: L('where-is-bennu', 'ou-est-bennu'),
    question: L('Where is the asteroid Bennu now?', 'Où est l’astéroïde Bennu ?'),
    lead: L(
      'Bennu, a near-Earth asteroid about 490 m across, gave the largest asteroid sample ever returned, 121.6 g brought back by NASA’s OSIRIS-REx in 2023; its live distance is computed below.',
      'Bennu, un astéroïde géocroiseur d’environ 490 m, a fourni le plus gros échantillon d’astéroïde jamais rapporté, 121,6 g ramenés par la sonde OSIRIS-REx de la NASA en 2023 ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid Bennu from the Sun and the Earth: the rubble-pile asteroid sampled by NASA’s OSIRIS-REx, and its small impact risk.',
      'Distance en direct de l’astéroïde Bennu au Soleil et à la Terre : l’amas de débris échantillonné par OSIRIS-REx, et son faible risque d’impact.',
    ),
    intro: L(
      'Bennu is a spinning-top-shaped pile of loosely bound rubble. NASA’s OSIRIS-REx went into orbit around it on 3 December 2018 and, on 20 October 2020, briefly touched the surface with its sampling arm. The ground gave way almost like a pit of plastic balls: the arm would have sunk in had the probe not backed away at once. Its capsule landed in Utah on 24 September 2023, and the sample contains amino acids and all five bases of DNA and RNA. Bennu also matters for planetary defence. Because its orbit passes near the Earth’s, astronomers follow it very precisely, even measuring how the warmth it gives off pushes it very gently, to predict where it will be for centuries.',
      'Bennu est un amas de débris peu liés, en forme de toupie. La sonde OSIRIS-REx de la NASA s’est placée en orbite autour de lui le 3 décembre 2018 et, le 20 octobre 2020, a brièvement touché sa surface avec son bras de prélèvement. Le sol a cédé presque comme une piscine à balles : le bras s’y serait enfoncé si la sonde n’avait pas reculé aussitôt. Sa capsule s’est posée dans l’Utah le 24 septembre 2023, et l’échantillon contient des acides aminés et les cinq bases de l’ADN et de l’ARN. Bennu compte aussi pour la défense planétaire. Comme son orbite passe près de celle de la Terre, les astronomes le suivent très précisément, mesurant même la poussée très douce de la chaleur qu’il émet, pour prédire où il sera pendant des siècles.',
    ),
    faq: [
      {
        q: L('Will Bennu hit the Earth?', 'Bennu va-t-il percuter la Terre ?'),
        a: L(
          'Very probably not: its chance of hitting the Earth in 2182 is about 1 in 2,700, which means it misses in 2,699 cases out of 2,700.',
          'Très probablement pas : sa probabilité de percuter la Terre en 2182 est d’environ 1 sur 2 700, autrement dit il nous manque dans 2 699 cas sur 2 700.',
        ),
      },
      {
        q: L('What happened to OSIRIS-REx?', 'Qu’est devenue OSIRIS-REx ?'),
        a: L(
          'Renamed OSIRIS-APEX, it is heading for the asteroid Apophis, which passes very close to the Earth in 2029.',
          'Rebaptisée OSIRIS-APEX, elle se dirige vers l’astéroïde Apophis, qui frôlera la Terre en 2029.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:101955-bennu', follow: true, hideMissions: true },
    related: ['osiris-apex', '162173-ryugu', 'asteroids'],
  },
  {
    id: '65803-didymos',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:65803-didymos',
    slug: L('where-is-didymos', 'ou-est-didymos'),
    question: L('Where is the asteroid Didymos now?', 'Où est l’astéroïde Didymos ?'),
    lead: L(
      'Didymos is a near-Earth asteroid with a small moon, Dimorphos, which NASA’s DART spacecraft struck on purpose in 2022 to test how to deflect an asteroid; its live distance is computed below.',
      'Didymos est un astéroïde géocroiseur doté d’une petite lune, Dimorphos, que la sonde DART de la NASA a percutée volontairement en 2022 pour tester la déviation d’un astéroïde ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the double asteroid Didymos from the Sun and the Earth, whose moon Dimorphos was struck by NASA’s DART in 2022.',
      'Distance en direct de l’astéroïde double Didymos au Soleil et à la Terre, dont la lune Dimorphos a été percutée par la sonde DART en 2022.',
    ),
    intro: L(
      'Didymos, Greek for “twin”, is a near-Earth asteroid about 770 m across with a small moon, Dimorphos, about 150 m across: a binary asteroid. From the Earth, the pair looks like a single point of light, but each time one body passes in front of the other, the light dips slightly. Timing those dips showed that Dimorphos went around Didymos in 11 hours 55 minutes. On 26 September 2022, NASA’s DART spacecraft crashed into Dimorphos on purpose while Italy’s LICIACube CubeSat photographed the impact. Telescopes then timed the dips again: the orbit had become about 32 minutes shorter. It was the first proof that a spacecraft can change the path of a natural body, and ESA’s Hera was sent to study the result up close.',
      'Didymos, « jumeau » en grec, est un astéroïde géocroiseur d’environ 770 m doté d’une petite lune, Dimorphos, d’environ 150 m : un astéroïde double. Depuis la Terre, le couple ressemble à un seul point lumineux, mais chaque fois qu’un des corps passe devant l’autre, la lumière baisse un peu. En chronométrant ces baisses, on a établi que Dimorphos faisait le tour de Didymos en 11 heures 55 minutes. Le 26 septembre 2022, la sonde DART de la NASA s’est écrasée volontairement sur Dimorphos, tandis que le CubeSat italien LICIACube photographiait l’impact. Les télescopes ont de nouveau chronométré les baisses : l’orbite avait raccourci d’environ 32 minutes. C’était la première preuve qu’une sonde peut modifier la trajectoire d’un corps naturel, et la sonde Hera de l’ESA a été envoyée en étudier le résultat de près.',
    ),
    faq: [
      {
        q: L('Why aim at the moon and not at Didymos?', 'Pourquoi viser la lune et pas Didymos ?'),
        a: L(
          'A change in the moon’s orbit around Didymos shows within weeks by timing the dips in light, while a change in the pair’s path around the Sun would have been far too small to measure quickly.',
          'Un changement de l’orbite de la lune autour de Didymos se voit en quelques semaines en chronométrant les baisses de lumière, alors qu’un changement de la trajectoire du couple autour du Soleil aurait été bien trop petit pour être mesuré vite.',
        ),
      },
      {
        q: L('Did DART put the Earth at risk?', 'DART a-t-elle mis la Terre en danger ?'),
        a: L(
          'No: the pair was chosen because its orbit does not threaten the Earth, and the impact only changed the moon’s motion around Didymos noticeably.',
          'Non : le couple a été choisi parce que son orbite ne menace pas la Terre, et l’impact n’a changé de façon notable que le mouvement de la lune autour de Didymos.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:65803-didymos', follow: true, hideMissions: true },
    related: ['hera', '101955-bennu', 'asteroids'],
  },
  {
    id: '152830-dinkinesh',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:152830-dinkinesh',
    slug: L('where-is-dinkinesh', 'ou-est-dinkinesh'),
    question: L('Where is the asteroid Dinkinesh now?', 'Où est l’astéroïde Dinkinesh ?'),
    lead: L(
      'Dinkinesh, a small main-belt asteroid about 740 m across, was the first target of NASA’s Lucy, which found its double moon in 2023; its live distance is computed below.',
      'Dinkinesh, un petit astéroïde de la ceinture principale d’environ 740 m, a été la première cible de la sonde Lucy de la NASA, qui y a découvert une lune double en 2023 ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid Dinkinesh from the Sun and the Earth, where NASA’s Lucy found Selam, a moon made of two lobes stuck together.',
      'Distance en direct de l’astéroïde Dinkinesh au Soleil et à la Terre, où la sonde Lucy a trouvé Selam, une lune faite de deux lobes collés.',
    ),
    intro: L(
      'NASA’s Lucy is on its way to the Trojan asteroids that share Jupiter’s orbit. On the way, the team added a small main-belt asteroid to its route, Dinkinesh, to test the system that keeps the instruments pointed at a target during a fast flyby. On 1 November 2023 Lucy passed 425 km from it and found a surprise: Dinkinesh has a moon, Selam, about 220 m across, and Selam is itself two rounded lobes resting against each other. Such a body is called a contact binary; Selam was the first ever seen orbiting an asteroid. Dinkinesh means “you are wonderful” in Amharic: it is the Ethiopian name of Lucy, the famous fossil after which the mission is named.',
      'La sonde Lucy de la NASA se dirige vers les astéroïdes troyens qui partagent l’orbite de Jupiter. En chemin, l’équipe a ajouté à son parcours un petit astéroïde de la ceinture principale, Dinkinesh, pour tester le système qui garde les instruments pointés sur une cible pendant un survol rapide. Le 1er novembre 2023, Lucy est passée à 425 km de lui et a fait une découverte : Dinkinesh a une lune, Selam, d’environ 220 m, et Selam est elle-même formée de deux lobes arrondis appuyés l’un contre l’autre. Un tel corps s’appelle un binaire de contact ; Selam est le premier jamais vu en orbite autour d’un astéroïde. Dinkinesh signifie « tu es merveilleuse » en amharique : c’est le nom éthiopien de Lucy, le célèbre fossile qui a donné son nom à la mission.',
    ),
    faq: [
      {
        q: L('How does a contact binary form?', 'Comment se forme un binaire de contact ?'),
        a: L(
          'Two small bodies drift towards each other so slowly that they touch and stay together without breaking, a little like two snowballs pressed gently together.',
          'Deux petits corps se rapprochent si lentement qu’ils se touchent et restent collés sans se briser, un peu comme deux boules de neige pressées doucement l’une contre l’autre.',
        ),
      },
      {
        q: L('What does Selam mean?', 'Que signifie Selam ?'),
        a: L(
          '“Peace” in Amharic; it is also the name of the fossil of a young child of Lucy’s species, found in Ethiopia.',
          '« Paix » en amharique ; c’est aussi le nom du fossile d’un jeune enfant de l’espèce de Lucy, trouvé en Éthiopie.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:152830-dinkinesh', follow: true, hideMissions: true },
    related: ['lucy', '52246-donaldjohanson', '65803-didymos'],
  },
  {
    id: '52246-donaldjohanson',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:52246-donaldjohanson',
    slug: L('where-is-donaldjohanson', 'ou-est-donaldjohanson'),
    question: L('Where is the asteroid Donaldjohanson now?', 'Où est l’astéroïde Donaldjohanson ?'),
    lead: L(
      'Donaldjohanson, a main-belt asteroid about 8.8 km long made of two lobes, was flown past by NASA’s Lucy in 2025; its live distance is computed below.',
      'Donaldjohanson, un astéroïde de la ceinture principale d’environ 8,8 km de long formé de deux lobes, a été survolé par la sonde Lucy de la NASA en 2025 ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid Donaldjohanson from the Sun and the Earth, flown past by NASA’s Lucy in 2025 as a rehearsal for the Trojans.',
      'Distance en direct de l’astéroïde Donaldjohanson au Soleil et à la Terre, survolé par la sonde Lucy en 2025 en répétition avant les Troyens.',
    ),
    intro: L(
      'On 20 April 2025, NASA’s Lucy flew 960 km from Donaldjohanson, an elongated main-belt asteroid about 8.8 km long made of two lobes joined by a narrow neck. It was a rehearsal for the Trojan asteroids of Jupiter. A flyby is over in minutes, at many kilometres per second, and radio signals take minutes to travel between the probe and the Earth, too long for anyone to steer by hand: Lucy has to find its target, track it and point its cameras by itself, following a sequence prepared in advance. Each rehearsal lets the team check these steps on a real asteroid. Donaldjohanson also tumbles slowly, turning end over end about once every 10.5 days.',
      'Le 20 avril 2025, la sonde Lucy de la NASA est passée à 960 km de Donaldjohanson, un astéroïde allongé de la ceinture principale d’environ 8,8 km de long, formé de deux lobes reliés par un col étroit. C’était une répétition avant les astéroïdes troyens de Jupiter. Un survol se joue en quelques minutes, à plusieurs kilomètres par seconde, et les signaux radio mettent des minutes à aller de la sonde à la Terre, trop longtemps pour la piloter à la main : Lucy doit trouver sa cible, la suivre et pointer ses caméras toute seule, selon une séquence préparée à l’avance. Chaque répétition permet à l’équipe de vérifier ces étapes sur un vrai astéroïde. Donaldjohanson culbute aussi lentement, en faisant un tour sur lui-même environ tous les 10,5 jours.',
    ),
    faq: [
      {
        q: L('Who is Donald Johanson?', 'Qui est Donald Johanson ?'),
        a: L(
          'The palaeoanthropologist who discovered in Ethiopia, in 1974, the fossil skeleton nicknamed Lucy, after which the mission is named.',
          'Le paléoanthropologue qui a découvert en Éthiopie, en 1974, le squelette fossile surnommé Lucy, qui a donné son nom à la mission.',
        ),
      },
      {
        q: L('Where is Lucy going next?', 'Où va Lucy ensuite ?'),
        a: L(
          'To the Trojan asteroids, which share Jupiter’s orbit; it reaches the first of them in 2027.',
          'Vers les astéroïdes troyens, qui partagent l’orbite de Jupiter ; elle atteint le premier en 2027.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:52246-donaldjohanson', follow: true, hideMissions: true },
    related: ['lucy', '152830-dinkinesh', 'asteroids'],
  },
  {
    id: '98943-torifune',
    theme: 'small',
    kind: 'planet',
    target: 'asteroid:98943-torifune',
    slug: L('where-is-torifune', 'ou-est-torifune'),
    question: L('Where is the asteroid Torifune now?', 'Où est l’astéroïde Torifune ?'),
    lead: L(
      'Torifune, a small near-Earth asteroid about 840 m long, was flown past by JAXA’s Hayabusa2 in 2026, only about 400 m from its surface; its live distance is computed below.',
      'Torifune, un petit astéroïde géocroiseur d’environ 840 m de long, a été survolé par la sonde Hayabusa2 de la JAXA en 2026, à seulement 400 m environ de sa surface ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the asteroid Torifune, once 2001 CC21, from the Sun and the Earth, flown past very closely by JAXA’s Hayabusa2 in 2026.',
      'Distance en direct de l’astéroïde Torifune, autrefois 2001 CC21, au Soleil et à la Terre, survolé de très près par la sonde Hayabusa2 en 2026.',
    ),
    intro: L(
      'Before it had a name, Torifune was known as 2001 CC21, a code that tells its story. The year is when it was found; the first letter, C, gives the half-month, here the first half of February; the second letter and the small number count the order of discoveries in that half-month. Once its orbit was known well enough, it received the number 98943, and later a name. On 5 July 2026, JAXA’s Hayabusa2, on an extended mission after bringing back samples of Ryugu, flew about 400 m from its surface, closer than any earlier flyby of a solar system body, steered by new on-board guidance software. Its name comes from Ame-no-torifune, a god and his ship in Japanese mythology.',
      'Avant d’avoir un nom, Torifune s’appelait 2001 CC21, un code qui raconte son histoire. L’année est celle de sa découverte ; la première lettre, C, donne la quinzaine, ici la première moitié de février ; la seconde lettre et le petit nombre comptent l’ordre des découvertes dans cette quinzaine. Quand son orbite a été assez bien connue, il a reçu le numéro 98943, puis plus tard un nom. Le 5 juillet 2026, la sonde Hayabusa2 de la JAXA, en mission prolongée après avoir rapporté des échantillons de Ryugu, est passée à environ 400 m de sa surface, plus près qu’aucun survol antérieur d’un corps du système solaire, guidée par un nouveau logiciel de navigation embarqué. Son nom vient d’Ame-no-torifune, un dieu et son navire dans la mythologie japonaise.',
    ),
    faq: [
      {
        q: L('Where is Hayabusa2 going next?', 'Où va Hayabusa2 ensuite ?'),
        a: L(
          'To 1998 KY26, a tiny asteroid that spins very fast, which it should reach in 2031.',
          'Vers 1998 KY26, un minuscule astéroïde qui tourne très vite, qu’elle devrait atteindre en 2031.',
        ),
      },
      {
        q: L('Why fly so close?', 'Pourquoi passer si près ?'),
        a: L(
          'A close pass shows the surface in fine detail, and it tested the new guidance software, which has to steer the probe by itself since signals from the Earth arrive too late.',
          'Un passage rapproché montre la surface en détail, et il a mis à l’épreuve le nouveau logiciel de navigation, qui doit guider la sonde seul, car les signaux de la Terre arrivent trop tard.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'asteroid:98943-torifune', follow: true, hideMissions: true },
    related: ['hayabusa2', '162173-ryugu', 'asteroids'],
  },
];
