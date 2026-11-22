/** Guide pages of the comets of catalog/comets.json: famous returning comets, spacecraft targets and current telescope targets. */
import type { Topic } from './topics';

const L = (en: string, fr: string): { en: string; fr: string } => ({ en, fr });

export const COMET_TOPICS: readonly Topic[] = [
  {
    id: 'halley',
    theme: 'small',
    kind: 'planet',
    target: 'comet:halley',
    slug: L('where-is-halleys-comet', 'ou-est-la-comete-de-halley'),
    question: L('Where is Halley’s Comet now?', 'Où est la comète de Halley ?'),
    lead: L(
      'Halley’s Comet comes back near the Sun about every 76 years and was last seen in 1986; its live distance is computed below.',
      'La comète de Halley revient près du Soleil environ tous les 76 ans et a été vue pour la dernière fois en 1986 ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Halley’s Comet from the Sun and the Earth, and why astronomers could predict its return.',
      'Distance en direct de la comète de Halley au Soleil et à la Terre, et pourquoi les astronomes ont pu prédire son retour.',
    ),
    intro: L(
      'For centuries comets were seen as surprises in the sky. Edmond Halley, using Isaac Newton’s new law of gravity, noticed that the comets of 1531, 1607 and 1682 followed almost the same path, and concluded that they were one comet on a stretched orbit around the Sun. He predicted its return for 1758; it was found again on 25 December of that year, years after his death, a triumph for Newton’s physics. Halley’s Comet spends most of its 76-year orbit far beyond the planets, where it is a dark lump of ice too faint to see, and becomes bright only during the few months it spends near the Sun. Its orbit is retrograde: it travels around the Sun in the opposite direction to the planets.',
      'Pendant des siècles, les comètes ont été vues comme des surprises du ciel. Edmond Halley, s’appuyant sur la nouvelle loi de la gravitation d’Isaac Newton, a remarqué que les comètes de 1531, 1607 et 1682 suivaient presque le même chemin, et en a conclu qu’il s’agissait d’une seule comète sur une orbite allongée autour du Soleil. Il a prédit son retour pour 1758 ; elle a été retrouvée le 25 décembre de cette année-là, des années après sa mort, un triomphe pour la physique de Newton. La comète de Halley passe l’essentiel de son orbite de 76 ans bien au-delà des planètes, où elle n’est qu’un bloc de glace sombre, trop faible pour être vu, et ne brille que pendant les quelques mois qu’elle passe près du Soleil. Son orbite est rétrograde : elle tourne autour du Soleil dans le sens inverse des planètes.',
    ),
    faq: [
      {
        q: L('When will Halley’s Comet come back?', 'Quand la comète de Halley reviendra-t-elle ?'),
        a: L(
          'In 2061, when it should again be visible to the naked eye; in 1986 five spacecraft flew past it, and Giotto photographed its nucleus.',
          'En 2061, où elle devrait de nouveau être visible à l’œil nu ; en 1986, cinq sondes l’ont survolée, et Giotto a photographié son noyau.',
        ),
      },
      {
        q: L(
          'Can I see pieces of Halley’s Comet today?',
          'Peut-on voir des morceaux de la comète de Halley aujourd’hui ?',
        ),
        a: L(
          'Yes: the dust it left along its orbit makes the Eta Aquariid shooting stars in May and the Orionids in October, when the Earth crosses that dust.',
          'Oui : la poussière laissée sur son orbite donne les étoiles filantes des Êta Aquarides en mai et des Orionides en octobre, quand la Terre traverse cette poussière.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'comet:halley', follow: true, hideMissions: true },
    related: ['comets', 'pons-brooks', 'hartley-iras'],
  },
  {
    id: 'encke',
    theme: 'small',
    kind: 'planet',
    target: 'comet:encke',
    slug: L('where-is-comet-encke', 'ou-est-la-comete-d-encke'),
    question: L('Where is Comet Encke now?', 'Où est la comète d’Encke ?'),
    lead: L(
      'Comet Encke has the shortest period of any known comet, going around the Sun every 3.3 years and coming closer to it than Mercury; its live distance is computed below.',
      'La comète d’Encke a la plus courte période connue, faisant le tour du Soleil en 3,3 ans et passant plus près de lui que Mercure ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Comet Encke, the comet with the shortest known period, from the Sun and the Earth, and how it feeds the Taurid meteors.',
      'Distance en direct de la comète d’Encke, la comète de plus courte période connue, au Soleil et à la Terre, et comment elle nourrit les Taurides.',
    ),
    intro: L(
      'Comet Encke was first seen by Pierre Méchain in 1786, but it was Johann Franz Encke who showed in 1819 that several comets seen since then were the same object, returning every 3.3 years. It was only the second comet, after Halley’s, whose return was predicted. Despite passing so close to the Sun so often, it is a fairly faint comet, usually a binocular or telescope target. The gas and dust it sheds spread along its whole orbit: when the Earth crosses this stream each year, the grains burn up in our atmosphere as the Taurid meteors of October and November, known for their slow, bright fireballs. Its next perihelion, its closest point to the Sun, falls on 10 February 2027.',
      'La comète d’Encke a été vue pour la première fois par Pierre Méchain en 1786, mais c’est Johann Franz Encke qui a montré en 1819 que plusieurs comètes observées depuis étaient le même objet, revenant tous les 3,3 ans. C’était seulement la deuxième comète, après celle de Halley, dont le retour a été prédit. Bien qu’elle passe très souvent très près du Soleil, c’est une comète assez faible, en général une cible pour jumelles ou télescope. Le gaz et la poussière qu’elle libère s’étalent le long de toute son orbite : chaque année, quand la Terre traverse ce courant, les grains se consument dans notre atmosphère et forment les étoiles filantes des Taurides, en octobre et novembre, connues pour leurs bolides lents et brillants. Son prochain périhélie, son point le plus proche du Soleil, tombe le 10 février 2027.',
    ),
    faq: [
      {
        q: L(
          'Why is a comet’s period so short?',
          'Pourquoi la période d’une comète peut-elle être si courte ?',
        ),
        a: L(
          'Its orbit is small: at its farthest it does not go much beyond the asteroid belt, so a lap around the Sun is quick, like a planet close to the Sun.',
          'Son orbite est petite : au plus loin, elle ne dépasse guère la ceinture d’astéroïdes, donc un tour du Soleil est rapide, comme pour une planète proche du Soleil.',
        ),
      },
      {
        q: L('What is a fireball?', 'Qu’est-ce qu’un bolide ?'),
        a: L(
          'A shooting star much brighter than usual, made by a larger grain or pebble burning up in the atmosphere.',
          'Une étoile filante bien plus brillante que d’habitude, produite par un grain ou un caillou plus gros qui se consume dans l’atmosphère.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'comet:encke', follow: true, hideMissions: true },
    related: ['comets', 'halley', 'mercury'],
  },
  {
    id: 'tempel-1',
    theme: 'small',
    kind: 'planet',
    target: 'comet:tempel-1',
    slug: L('where-is-comet-tempel-1', 'ou-est-la-comete-tempel-1'),
    question: L('Where is Comet Tempel 1 now?', 'Où est la comète Tempel 1 ?'),
    lead: L(
      'Comet Tempel 1, about 6 km across, was struck on purpose by NASA’s Deep Impact mission in 2005; its live distance is computed below.',
      'La comète Tempel 1, d’environ 6 km, a été percutée exprès par la mission Deep Impact de la NASA en 2005 ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Comet Tempel 1 from the Sun and the Earth, and what NASA learned by firing an impactor into it.',
      'Distance en direct de la comète Tempel 1 au Soleil et à la Terre, et ce que la NASA a appris en la frappant avec un impacteur.',
    ),
    intro: L(
      'The surface of a comet is not what it is made of: the Sun’s heat bakes it into a dark crust of dust, while fresh ice hides beneath. To look inside, NASA’s Deep Impact spacecraft released an impactor, a 370 kg block made mostly of copper, which hit Comet Tempel 1 on 4 July 2005 at more than 10 km/s. The flyby spacecraft watched a bright plume of very fine dust and ice burst out, showing that the nucleus is fluffy and porous, more like a pile of powder than a solid rock. Six years later, on 14 February 2011, NASA’s Stardust flew past and photographed the crater left by the impact. Tempel 1 goes around the Sun every 5.6 years; its next perihelion falls on 12 February 2028.',
      'La surface d’une comète ne dit pas de quoi elle est faite : la chaleur du Soleil la cuit en une croûte sombre de poussière, tandis que la glace fraîche se cache en dessous. Pour regarder à l’intérieur, la sonde Deep Impact de la NASA a largué un impacteur, un bloc de 370 kg fait surtout de cuivre, qui a frappé la comète Tempel 1 le 4 juillet 2005 à plus de 10 km/s. La sonde a vu jaillir un panache brillant de poussière très fine et de glace, montrant que le noyau est poreux et peu compact, plus proche d’un tas de poudre que d’un rocher. Six ans plus tard, le 14 février 2011, la sonde Stardust de la NASA l’a survolée et a photographié le cratère laissé par l’impact. Tempel 1 fait le tour du Soleil en 5,6 ans ; son prochain périhélie tombe le 12 février 2028.',
    ),
    faq: [
      {
        q: L(
          'Did Deep Impact change the comet’s orbit?',
          'Deep Impact a-t-elle changé l’orbite de la comète ?',
        ),
        a: L(
          'Only by an immeasurably small amount: the impactor was tiny compared with a nucleus several kilometres across.',
          'D’une quantité infime, impossible à mesurer : l’impacteur était minuscule face à un noyau de plusieurs kilomètres.',
        ),
      },
      {
        q: L('Can I see Tempel 1?', 'Peut-on voir Tempel 1 ?'),
        a: L(
          'Only with a telescope, around its perihelion; it never becomes bright enough for the naked eye.',
          'Seulement au télescope, autour de son périhélie ; elle ne devient jamais assez brillante pour l’œil nu.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'comet:tempel-1', follow: true, hideMissions: true },
    related: ['comets', 'hartley-2', 'tempel-2'],
  },
  {
    id: 'pons-brooks',
    theme: 'small',
    kind: 'planet',
    target: 'comet:pons-brooks',
    slug: L('where-is-comet-pons-brooks', 'ou-est-la-comete-pons-brooks'),
    question: L('Where is Comet Pons-Brooks now?', 'Où est la comète Pons-Brooks ?'),
    lead: L(
      'Comet Pons-Brooks, nicknamed the “devil comet” for its horned outbursts, returns about every 71 years and will come back in 2095; its live distance is computed below.',
      'La comète Pons-Brooks, surnommée « comète du diable » pour ses sursauts en forme de cornes, revient environ tous les 71 ans et reviendra en 2095 ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Comet Pons-Brooks, the “devil comet” of 2024, from the Sun and the Earth, and why comets have outbursts.',
      'Distance en direct de la comète Pons-Brooks, la « comète du diable » de 2024, au Soleil et à la Terre, et pourquoi les comètes ont des sursauts.',
    ),
    intro: L(
      'Comets do not always brighten smoothly as they approach the Sun. Pons-Brooks had a series of outbursts before its perihelion of 21 April 2024: within hours its brightness jumped, as pockets of ice under the crust suddenly turned to gas and blew out clouds of dust. Shadows cast by parts of the nucleus probably gave its glowing head a horned shape, hence its nickname. It reached about magnitude 4 in spring 2024, visible to the naked eye under a dark sky. Pons-Brooks belongs to the Halley-type comets, whose periods last between about 20 and 200 years: long enough that each return is a once-in-a-lifetime event. Jean-Louis Pons found it in 1812, and William Brooks rediscovered it in 1883.',
      'Les comètes ne brillent pas toujours de plus en plus régulièrement en s’approchant du Soleil. Pons-Brooks a connu une série de sursauts avant son périhélie du 21 avril 2024 : en quelques heures, son éclat bondissait, quand des poches de glace sous la croûte se changeaient soudain en gaz et projetaient des nuages de poussière. Des ombres portées par des reliefs du noyau ont sans doute donné à sa tête lumineuse une forme à cornes, d’où son surnom. Elle a atteint environ la magnitude 4 au printemps 2024, visible à l’œil nu sous un ciel noir. Pons-Brooks fait partie des comètes de type Halley, dont la période va d’environ 20 à 200 ans : assez longue pour que chaque retour ne se voie qu’une fois dans une vie. Jean-Louis Pons l’a trouvée en 1812, et William Brooks l’a redécouverte en 1883.',
    ),
    faq: [
      {
        q: L('Is the devil comet dangerous?', 'La comète du diable est-elle dangereuse ?'),
        a: L(
          'No: its nickname only describes the shape of its coma during the outbursts, and its orbit keeps it well away from the Earth.',
          'Non : son surnom décrit seulement la forme de sa chevelure pendant les sursauts, et son orbite la tient bien à l’écart de la Terre.',
        ),
      },
      {
        q: L('When will Pons-Brooks come back?', 'Quand Pons-Brooks reviendra-t-elle ?'),
        a: L(
          'In 2095, about 71 years after its 2024 visit.',
          'En 2095, environ 71 ans après son passage de 2024.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'comet:pons-brooks', follow: true, hideMissions: true },
    related: ['comets', 'halley', 'olbers'],
  },
  {
    id: 'olbers',
    theme: 'small',
    kind: 'planet',
    target: 'comet:olbers',
    slug: L('where-is-comet-olbers', 'ou-est-la-comete-d-olbers'),
    question: L('Where is Comet Olbers now?', 'Où est la comète d’Olbers ?'),
    lead: L(
      'Comet Olbers goes around the Sun about every 70 years, passed its last perihelion in 2024 and will return in 2094; its live distance is computed below.',
      'La comète d’Olbers fait le tour du Soleil environ tous les 70 ans, a franchi son dernier périhélie en 2024 et reviendra en 2094 ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Comet Olbers from the Sun and the Earth, and how Kepler’s laws make a comet race near the Sun and crawl far from it.',
      'Distance en direct de la comète d’Olbers au Soleil et à la Terre, et comment les lois de Kepler font filer une comète près du Soleil et traîner loin de lui.',
    ),
    intro: L(
      'Heinrich Olbers, a German physician who observed the sky from his home in Bremen, discovered this comet on 6 March 1815; he is also known for Olbers’ paradox, the question of why the night sky is dark. His comet follows a long, stretched orbit and returns about every 70 years. Like every body around the Sun, it obeys Kepler’s laws: it moves fast when close to the Sun and slowly when far away. So it rushes through the inner solar system in a few months around perihelion, as it did around 30 June 2024, when it reached about magnitude 6 to 7, a binocular object, and then spends decades crawling through the cold, dark outer part of its orbit, beyond Neptune’s distance.',
      'Heinrich Olbers, médecin allemand qui observait le ciel depuis sa maison de Brême, a découvert cette comète le 6 mars 1815 ; il est aussi connu pour le paradoxe d’Olbers, la question de savoir pourquoi le ciel nocturne est noir. Sa comète suit une longue orbite étirée et revient environ tous les 70 ans. Comme tout corps autour du Soleil, elle obéit aux lois de Kepler : elle va vite près du Soleil et lentement loin de lui. Elle traverse donc le Système solaire intérieur en quelques mois autour du périhélie, comme autour du 30 juin 2024, où elle a atteint environ la magnitude 6 à 7, un objet pour jumelles, puis passe des décennies à se traîner dans la partie froide et sombre de son orbite, au-delà de la distance de Neptune.',
    ),
    faq: [
      {
        q: L('Why does the night sky look dark?', 'Pourquoi le ciel nocturne est-il noir ?'),
        a: L(
          'Olbers asked why, if stars filled an endless, eternal Universe, every line of sight would not end on a star. The answer: the Universe has an age, so light from very distant stars has not reached us yet.',
          'Olbers se demandait pourquoi, si des étoiles remplissaient un Univers infini et éternel, chaque direction du regard ne finirait pas sur une étoile. La réponse : l’Univers a un âge, donc la lumière des étoiles très lointaines ne nous est pas encore parvenue.',
        ),
      },
      {
        q: L('When will Comet Olbers return?', 'Quand la comète d’Olbers reviendra-t-elle ?'),
        a: L(
          'In 2094, about 70 years after its 2024 visit.',
          'En 2094, environ 70 ans après son passage de 2024.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'comet:olbers', follow: true, hideMissions: true },
    related: ['comets', 'pons-brooks', 'halley'],
  },
  {
    id: 'schwassmann-wachmann-1',
    theme: 'small',
    kind: 'planet',
    target: 'comet:schwassmann-wachmann-1',
    slug: L('where-is-comet-schwassmann-wachmann-1', 'ou-est-la-comete-schwassmann-wachmann-1'),
    question: L('Where is Comet Schwassmann-Wachmann 1 now?', 'Où est la comète Schwassmann-Wachmann 1 ?'),
    lead: L(
      'Comet Schwassmann-Wachmann 1 circles the Sun on a nearly round orbit just beyond Jupiter and flares up in sudden outbursts several times a year; its live distance is computed below.',
      'La comète Schwassmann-Wachmann 1 tourne autour du Soleil sur une orbite presque circulaire juste au-delà de Jupiter et s’embrase en sursauts soudains plusieurs fois par an ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Comet Schwassmann-Wachmann 1 from the Sun and the Earth: an unusual comet, always active beyond Jupiter, known for its outbursts.',
      'Distance en direct de la comète Schwassmann-Wachmann 1 au Soleil et à la Terre : toujours active au-delà de Jupiter, elle est connue pour ses sursauts.',
    ),
    intro: L(
      'Most comets follow very stretched orbits and wake up only when they come close to the Sun. Schwassmann-Wachmann 1, discovered at Hamburg Observatory in 1927, is different: its orbit is almost a circle, always between 5.8 and 6.3 times the Earth’s distance from the Sun, just beyond Jupiter. Water ice does not turn to gas that far out, in the cold, yet this comet is always active, so astronomers think other, more easily evaporated ices drive it. Several times a year it suddenly brightens by up to 5 magnitudes, a hundred times, within hours, then slowly fades. Its nucleus, about 60 km across, is one of the largest known. Astronomers see it as a body caught on its way from the outer solar system towards Jupiter’s family of comets.',
      'La plupart des comètes suivent des orbites très allongées et ne se réveillent qu’en s’approchant du Soleil. Schwassmann-Wachmann 1, découverte à l’observatoire de Hambourg en 1927, est différente : son orbite est presque un cercle, toujours entre 5,8 et 6,3 fois la distance Terre–Soleil, juste au-delà de Jupiter. Si loin, dans le froid, la glace d’eau ne se change pas en gaz, et pourtant cette comète est toujours active : les astronomes pensent que d’autres glaces, qui s’évaporent plus facilement, l’animent. Plusieurs fois par an, son éclat augmente soudain de jusqu’à 5 magnitudes, cent fois, en quelques heures, puis décline lentement. Son noyau, d’environ 60 km, est l’un des plus grands connus. Les astronomes y voient un corps saisi en chemin entre les confins du Système solaire et la famille des comètes de Jupiter.',
    ),
    faq: [
      {
        q: L('Can I see its outbursts?', 'Peut-on voir ses sursauts ?'),
        a: L(
          'With a telescope: it is usually around magnitude 16, and amateur astronomers watch it regularly to catch the next outburst.',
          'Au télescope : elle est d’habitude vers la magnitude 16, et des astronomes amateurs la surveillent régulièrement pour saisir le prochain sursaut.',
        ),
      },
      {
        q: L('What does 5 magnitudes mean?', 'Que signifient 5 magnitudes ?'),
        a: L(
          'The magnitude scale counts brightness backwards and in steps: 5 magnitudes less means exactly 100 times brighter.',
          'L’échelle des magnitudes compte l’éclat à rebours et par paliers : 5 magnitudes de moins, c’est exactement 100 fois plus brillant.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'comet:schwassmann-wachmann-1', follow: true, hideMissions: true },
    related: ['comets', 'jupiter', 'mcnaught-220p'],
  },
  {
    id: 'churyumov-gerasimenko',
    theme: 'small',
    kind: 'planet',
    target: 'comet:churyumov-gerasimenko',
    slug: L('where-is-comet-churyumov-gerasimenko', 'ou-est-la-comete-tchourioumov-guerassimenko'),
    question: L('Where is Comet Churyumov-Gerasimenko now?', 'Où est la comète Tchourioumov-Guérassimenko ?'),
    lead: L(
      'Comet 67P/Churyumov-Gerasimenko, a duck-shaped nucleus about 4 km across, is the first comet a spacecraft orbited, ESA’s Rosetta from 2014 to 2016; its live distance is computed below.',
      'La comète 67P/Tchourioumov-Guérassimenko, un noyau en forme de canard d’environ 4 km, est la première comète autour de laquelle une sonde a tourné, Rosetta de l’ESA, de 2014 à 2016 ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Comet 67P/Churyumov-Gerasimenko from the Sun and the Earth, the comet ESA’s Rosetta orbited and landed on.',
      'Distance en direct de la comète 67P/Tchourioumov-Guérassimenko au Soleil et à la Terre, la comète autour de laquelle Rosetta, de l’ESA, a tourné.',
    ),
    intro: L(
      'ESA’s Rosetta travelled for ten years to reach Comet 67P, arriving on 6 August 2014. Instead of a quick flyby, it went into orbit and followed the comet for two years, watching it wake up as it neared the Sun: jets of gas and dust grew from its surface, then calmed again as it moved away. Its odd duck shape, two lobes joined by a narrow neck, suggests two smaller bodies that touched gently long ago and stuck together. On 12 November 2014 the Philae lander became the first craft to land on a comet, bouncing before it came to rest in a shadowed spot. Rosetta found organic molecules, the building blocks of chemistry, in the comet’s dust and gas, and ended its mission by touching down on 30 September 2016.',
      'La sonde Rosetta de l’ESA a voyagé dix ans pour rejoindre la comète 67P, où elle est arrivée le 6 août 2014. Au lieu d’un survol, elle s’est mise en orbite et a suivi la comète pendant deux ans, la regardant se réveiller à l’approche du Soleil : des jets de gaz et de poussière ont jailli de sa surface, puis se sont calmés quand elle s’est éloignée. Sa curieuse forme de canard, deux lobes reliés par un cou étroit, évoque deux petits corps qui se sont touchés en douceur et sont restés collés. Le 12 novembre 2014, l’atterrisseur Philae a été le premier engin à se poser sur une comète, rebondissant avant de s’arrêter à l’ombre. Rosetta a trouvé des molécules organiques, les briques de la chimie, dans la poussière et le gaz de la comète, et a terminé sa mission en s’y posant le 30 septembre 2016.',
    ),
    faq: [
      {
        q: L('Where is Rosetta now?', 'Où est Rosetta maintenant ?'),
        a: L(
          'Still on the comet’s surface, where it touched down in 2016; it travels around the Sun with 67P, every 6.5 years.',
          'Toujours à la surface de la comète, où elle s’est posée en 2016 ; elle tourne autour du Soleil avec 67P, en 6,5 ans.',
        ),
      },
      {
        q: L('Why do we say 67P?', 'Pourquoi dit-on 67P ?'),
        a: L(
          'P means a periodic comet, and 67 is its number in the list of periodic comets whose returns have been confirmed.',
          'P signifie comète périodique, et 67 est son numéro dans la liste des comètes périodiques dont le retour a été confirmé.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'comet:churyumov-gerasimenko', follow: true, hideMissions: true },
    related: ['comets', '21-lutetia', '2867-steins'],
  },
  {
    id: 'hartley-2',
    theme: 'small',
    kind: 'planet',
    target: 'comet:hartley-2',
    slug: L('where-is-comet-hartley-2', 'ou-est-la-comete-hartley-2'),
    question: L('Where is Comet Hartley 2 now?', 'Où est la comète Hartley 2 ?'),
    lead: L(
      'Comet Hartley 2, a small peanut-shaped nucleus 2.25 km long, was visited by NASA’s Deep Impact spacecraft in 2010; its live distance is computed below.',
      'La comète Hartley 2, un petit noyau en forme d’arachide long de 2,25 km, a été visitée par la sonde Deep Impact de la NASA en 2010 ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Comet Hartley 2 from the Sun and the Earth, the small, very active comet that Deep Impact flew past in 2010.',
      'Distance en direct de la comète Hartley 2 au Soleil et à la Terre, la petite comète très active survolée par Deep Impact en 2010.',
    ),
    intro: L(
      'After striking Comet Tempel 1 in 2005, NASA’s Deep Impact spacecraft still had fuel, so it was sent on an extended mission, EPOXI, to a second comet. On 4 November 2010 it flew about 700 km from Hartley 2, discovered by Malcolm Hartley in Australia in 1986. The nucleus turned out to be tiny, a peanut 2.25 km long, yet it released far more water than its size suggested. The images explained why: jets of carbon dioxide gas burst from its rough ends, carrying chunks of ice into space, where they turned to vapour in sunlight. Such a small comet that is so active is called hyperactive. That year it reached about magnitude 5, faintly visible to the naked eye. It goes around the Sun every 6.5 years.',
      'Après avoir percuté la comète Tempel 1 en 2005, la sonde Deep Impact de la NASA avait encore du carburant : elle a été envoyée, pour une mission prolongée baptisée EPOXI, vers une deuxième comète. Le 4 novembre 2010, elle est passée à environ 700 km de Hartley 2, découverte par Malcolm Hartley en Australie en 1986. Le noyau s’est révélé minuscule, une arachide longue de 2,25 km, mais il rejetait bien plus d’eau que sa taille ne le laissait prévoir. Les images ont donné l’explication : des jets de dioxyde de carbone jaillissaient de ses extrémités accidentées, emportant dans l’espace des blocs de glace qui se changeaient en vapeur au soleil. Une comète aussi petite et aussi active est dite hyperactive. Cette année-là, elle a atteint environ la magnitude 5, à peine visible à l’œil nu. Elle fait le tour du Soleil en 6,5 ans.',
    ),
    faq: [
      {
        q: L('When does Hartley 2 come back?', 'Quand Hartley 2 revient-elle ?'),
        a: L(
          'It returns every 6.5 years; its next perihelion is around 2030.',
          'Elle revient tous les 6,5 ans ; son prochain périhélie a lieu vers 2030.',
        ),
      },
      {
        q: L(
          'Why do comets give off carbon dioxide?',
          'Pourquoi les comètes rejettent-elles du dioxyde de carbone ?',
        ),
        a: L(
          'Comets hold frozen carbon dioxide, dry ice, as well as water ice; dry ice turns to gas at a much lower temperature, so it can push out chunks of water ice.',
          'Les comètes contiennent du dioxyde de carbone gelé, la neige carbonique, en plus de la glace d’eau ; il se change en gaz à une température bien plus basse et peut donc expulser des blocs de glace d’eau.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'comet:hartley-2', follow: true, hideMissions: true },
    related: ['comets', 'tempel-1', 'churyumov-gerasimenko'],
  },
  {
    id: 'hale-bopp',
    theme: 'small',
    kind: 'planet',
    target: 'comet:hale-bopp',
    slug: L('where-is-comet-hale-bopp', 'ou-est-la-comete-hale-bopp'),
    question: L('Where is Comet Hale-Bopp now?', 'Où est la comète Hale-Bopp ?'),
    lead: L(
      'Comet Hale-Bopp, the great comet of 1997, stayed visible to the naked eye for about 18 months and is now far beyond the planets; its live distance is computed below.',
      'La comète Hale-Bopp, la grande comète de 1997, est restée visible à l’œil nu pendant environ 18 mois et se trouve aujourd’hui bien au-delà des planètes ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Comet Hale-Bopp, the great comet of 1997, from the Sun and the Earth, as it heads back to the outer solar system.',
      'Distance en direct de la comète Hale-Bopp, la grande comète de 1997, au Soleil et à la Terre, alors qu’elle repart vers les confins du Système solaire.',
    ),
    intro: L(
      'Alan Hale in New Mexico and Thomas Bopp in Arizona found this comet on the same night, 23 July 1995, while it was still beyond Jupiter. To be visible so far from the Sun, it had to be big: its nucleus is about 60 km across, many times larger than a typical comet. Around its perihelion on 1 April 1997 millions of people saw it, with a bluish gas tail and a curved yellowish dust tail, and it stayed visible to the naked eye for about 18 months, a record. Hale-Bopp is a long-period comet: its orbit takes about 2,500 years and carries it far beyond Pluto, so no one alive today will see it again. The position shown follows it on that long journey outwards.',
      'Alan Hale au Nouveau-Mexique et Thomas Bopp en Arizona ont trouvé cette comète la même nuit, le 23 juillet 1995, alors qu’elle était encore au-delà de Jupiter. Pour être visible si loin du Soleil, elle devait être grosse : son noyau mesure environ 60 km, bien plus qu’une comète ordinaire. Autour de son périhélie du 1er avril 1997, des millions de personnes l’ont vue, avec une queue de gaz bleutée et une queue de poussière jaunâtre et courbée, et elle est restée visible à l’œil nu pendant environ 18 mois, un record. Hale-Bopp est une comète à longue période : son orbite dure environ 2 500 ans et l’emporte bien au-delà de Pluton ; personne de vivant aujourd’hui ne la reverra. La position affichée la suit dans ce long voyage vers l’extérieur.',
    ),
    faq: [
      {
        q: L('Can I still see Hale-Bopp?', 'Peut-on encore voir Hale-Bopp ?'),
        a: L(
          'Only with very large telescopes: it is now so far from the Sun that it has become a faint, frozen point.',
          'Seulement avec de très grands télescopes : elle est désormais si loin du Soleil qu’elle n’est plus qu’un point faible et gelé.',
        ),
      },
      {
        q: L('What is a long-period comet?', 'Qu’est-ce qu’une comète à longue période ?'),
        a: L(
          'A comet that takes more than 200 years to go around the Sun; most come from the Oort cloud, a vast, distant reservoir of icy bodies.',
          'Une comète qui met plus de 200 ans à faire le tour du Soleil ; la plupart viennent du nuage de Oort, un vaste réservoir lointain de corps glacés.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'comet:hale-bopp', follow: true, hideMissions: true },
    related: ['comets', 'tsuchinshan-atlas', 'bernardinelli-bernstein'],
  },
  {
    id: 'tsuchinshan-atlas',
    theme: 'small',
    kind: 'planet',
    target: 'comet:tsuchinshan-atlas',
    slug: L('where-is-comet-tsuchinshan-atlas', 'ou-est-la-comete-tsuchinshan-atlas'),
    question: L('Where is Comet Tsuchinshan-ATLAS now?', 'Où est la comète Tsuchinshan-ATLAS ?'),
    lead: L(
      'Comet Tsuchinshan-ATLAS, the bright naked-eye comet of October 2024, is leaving the inner solar system, possibly for good; its live distance is computed below.',
      'La comète Tsuchinshan-ATLAS, la brillante comète visible à l’œil nu en octobre 2024, quitte le Système solaire intérieur, peut-être pour toujours ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Comet Tsuchinshan-ATLAS, the bright comet of October 2024, from the Sun and the Earth, as it leaves the inner solar system.',
      'Distance en direct de la comète Tsuchinshan-ATLAS, brillante en octobre 2024, au Soleil et à la Terre, alors qu’elle quitte le Système solaire intérieur.',
    ),
    intro: L(
      'This comet was first seen in January 2023 by the Purple Mountain Observatory in China, whose name in Chinese is Tsuchinshan, and found again a few weeks later by the ATLAS survey. It passed closest to the Sun on 27 September 2024, then 0.47 au from the Earth on 12 October, and became a fine naked-eye comet with a long tail in the evening sky. It came from the far reaches of the solar system, and its passage near the planets changed its orbit. A small push from a planet’s gravity can turn a closed orbit into an open one: if its speed is now above the escape speed, the comet will never come back and will drift away into interstellar space. That is why its departure may be for good.',
      'Cette comète a été vue pour la première fois en janvier 2023 par l’observatoire de la Montagne Pourpre, en Chine, dont le nom chinois est Tsuchinshan, puis retrouvée quelques semaines plus tard par le relevé ATLAS. Elle est passée au plus près du Soleil le 27 septembre 2024, puis à 0,47 ua de la Terre le 12 octobre, devenant une belle comète visible à l’œil nu avec une longue queue dans le ciel du soir. Elle venait des confins du Système solaire, et son passage près des planètes a modifié son orbite. Une petite poussée due à la gravité d’une planète peut changer une orbite fermée en orbite ouverte : si sa vitesse dépasse maintenant la vitesse de libération, la comète ne reviendra jamais et partira vers l’espace interstellaire. C’est pourquoi son départ est peut-être définitif.',
    ),
    faq: [
      {
        q: L('What is an au?', 'Qu’est-ce qu’une ua ?'),
        a: L(
          'The astronomical unit, the average distance between the Earth and the Sun, about 150 million km.',
          'L’unité astronomique, la distance moyenne entre la Terre et le Soleil, environ 150 millions de km.',
        ),
      },
      {
        q: L('Can I still see it?', 'Peut-on encore la voir ?'),
        a: L(
          'Only with telescopes: it faded quickly as it moved away from the Sun and the Earth.',
          'Seulement au télescope : elle a vite faibli en s’éloignant du Soleil et de la Terre.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'comet:tsuchinshan-atlas', follow: true, hideMissions: true },
    related: ['comets', 'hale-bopp', 'sky-tonight'],
  },
  {
    id: 'tempel-2',
    theme: 'small',
    kind: 'planet',
    target: 'comet:tempel-2',
    slug: L('where-is-comet-tempel-2', 'ou-est-la-comete-tempel-2'),
    question: L('Where is Comet Tempel 2 now?', 'Où est la comète Tempel 2 ?'),
    lead: L(
      'Comet Tempel 2 goes around the Sun every 5.4 years and has one of the darkest kinds of surface in the solar system; its live distance is computed below.',
      'La comète Tempel 2 fait le tour du Soleil en 5,4 ans et possède l’une des surfaces les plus sombres du Système solaire ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Comet Tempel 2 from the Sun and the Earth, and why a comet made of ice is darker than coal.',
      'Distance en direct de la comète Tempel 2 au Soleil et à la Terre, et pourquoi une comète faite de glace est plus sombre que le charbon.',
    ),
    intro: L(
      'We picture comets as bright, but their nuclei are among the darkest objects known. Tempel 2, discovered by Wilhelm Tempel on 4 July 1873, has a very dark nucleus: like most comets, it reflects only a few per cent of the sunlight that falls on it, less than coal. The reason is a crust: each time the comet passes near the Sun, its surface ice turns to gas, but the heavier dust and dark, carbon-rich material stay behind and pile up, hiding the ice beneath. What makes a comet shine in the sky is not its nucleus but the cloud of gas and dust around it. Tempel 2 passed perihelion on 2 August 2026, 1.42 au from the Sun, and came within 0.41 au of the Earth the next day.',
      'On imagine les comètes brillantes, mais leurs noyaux comptent parmi les objets les plus sombres que l’on connaisse. Tempel 2, découverte par Wilhelm Tempel le 4 juillet 1873, a un noyau très sombre : comme la plupart des comètes, elle ne renvoie que quelques pour cent de la lumière du Soleil qu’elle reçoit, moins que le charbon. La raison est une croûte : à chaque passage près du Soleil, la glace de surface se change en gaz, mais la poussière plus lourde et une matière sombre riche en carbone restent sur place et s’accumulent, cachant la glace en dessous. Ce qui fait briller une comète dans le ciel, ce n’est pas son noyau mais le nuage de gaz et de poussière qui l’entoure. Tempel 2 a franchi son périhélie le 2 août 2026, à 1,42 ua du Soleil, et s’est approchée à 0,41 ua de la Terre le lendemain.',
    ),
    faq: [
      {
        q: L('How bright did Tempel 2 get?', 'Quel éclat Tempel 2 a-t-elle atteint ?'),
        a: L(
          'About magnitude 8 to 9 in August 2026, too faint for the naked eye: a target for binoculars or a telescope.',
          'Environ la magnitude 8 à 9 en août 2026, trop faible pour l’œil nu : une cible pour jumelles ou télescope.',
        ),
      },
      {
        q: L('Is Tempel 2 related to Tempel 1?', 'Tempel 2 a-t-elle un lien avec Tempel 1 ?'),
        a: L(
          'Only by its discoverer: Wilhelm Tempel found both, and the numbers tell his comets apart.',
          'Seulement par son découvreur : Wilhelm Tempel a trouvé les deux, et les numéros distinguent ses comètes.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'comet:tempel-2', follow: true, hideMissions: true },
    related: ['comets', 'tempel-1', 'howell'],
  },
  {
    id: 'howell',
    theme: 'small',
    kind: 'planet',
    target: 'comet:howell',
    slug: L('where-is-comet-howell', 'ou-est-la-comete-howell'),
    question: L('Where is Comet Howell now?', 'Où est la comète Howell ?'),
    lead: L(
      'Comet Howell, discovered in 1981 by Ellen Howell, goes around the Sun every 5.5 years and passed perihelion in March 2026; its live distance is computed below.',
      'La comète Howell, découverte en 1981 par Ellen Howell, fait le tour du Soleil en 5,5 ans et a franchi son périhélie en mars 2026 ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Comet Howell from the Sun and the Earth, a short-period comet of Jupiter’s family.',
      'Distance en direct de la comète Howell au Soleil et à la Terre, une comète à courte période de la famille de Jupiter.',
    ),
    intro: L(
      'Ellen Howell discovered this comet at Palomar Observatory, California, on 29 August 1981. It goes around the Sun every 5.5 years, which makes it a member of the Jupiter family: comets with periods shorter than about 20 years, whose farthest point lies near Jupiter’s orbit. They probably began far out, beyond Neptune, until encounters with the giant planets passed them inwards, one to the next, and Jupiter’s strong gravity finally trapped them on short orbits. Such orbits do not last: each close pass by Jupiter can stretch, shrink or tilt them again. Howell passed perihelion on 18 March 2026 and reached about magnitude 10. A comet is brightest around perihelion, when the Sun heats it most, and fades as it moves away.',
      'Ellen Howell a découvert cette comète à l’observatoire du mont Palomar, en Californie, le 29 août 1981. Elle fait le tour du Soleil en 5,5 ans, ce qui la range dans la famille de Jupiter : les comètes de période inférieure à 20 ans environ, dont le point le plus lointain se trouve près de l’orbite de Jupiter. Elles ont sans doute commencé loin, au-delà de Neptune, avant que des rencontres avec les planètes géantes les fassent passer vers l’intérieur, de l’une à l’autre, et que la forte gravité de Jupiter les piège sur des orbites courtes. Ces orbites ne durent pas : chaque passage près de Jupiter peut les étirer, les raccourcir ou les incliner. Howell a franchi son périhélie le 18 mars 2026, vers la magnitude 10. Une comète est la plus brillante autour du périhélie, quand le Soleil la chauffe le plus, et faiblit en s’éloignant.',
    ),
    faq: [
      {
        q: L('Can I see Comet Howell?', 'Peut-on voir la comète Howell ?'),
        a: L(
          'Only with a telescope: even at its best in 2026 it was about magnitude 10, far below what the naked eye can see.',
          'Seulement au télescope : même au mieux, en 2026, elle était vers la magnitude 10, bien en dessous de ce que voit l’œil nu.',
        ),
      },
      {
        q: L('What is a perihelion?', 'Qu’est-ce qu’un périhélie ?'),
        a: L(
          'The point of an orbit closest to the Sun; the farthest point is the aphelion.',
          'Le point d’une orbite le plus proche du Soleil ; le point le plus éloigné est l’aphélie.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'comet:howell', follow: true, hideMissions: true },
    related: ['comets', 'jupiter', 'tempel-2'],
  },
  {
    id: 'hartley-iras',
    theme: 'small',
    kind: 'planet',
    target: 'comet:hartley-iras',
    slug: L('where-is-comet-hartley-iras', 'ou-est-la-comete-hartley-iras'),
    question: L('Where is Comet Hartley-IRAS now?', 'Où est la comète Hartley-IRAS ?'),
    lead: L(
      'Comet Hartley-IRAS goes around the Sun every 21.5 years in the opposite direction to the planets; its live distance is computed below.',
      'La comète Hartley-IRAS fait le tour du Soleil en 21,5 ans, dans le sens inverse des planètes ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Comet Hartley-IRAS from the Sun and the Earth, a comet on a retrograde orbit, found by a telescope and a space telescope.',
      'Distance en direct de la comète Hartley-IRAS au Soleil et à la Terre, une comète sur orbite rétrograde, trouvée par un télescope et un télescope spatial.',
    ),
    intro: L(
      'All eight planets go around the Sun in the same direction, a trace of the flat, spinning disc of gas and dust they formed from. Comet Hartley-IRAS does the opposite: its orbit is retrograde. Comets can do this because many of them formed or were scattered far from that disc, in the Oort cloud, a huge sphere of icy bodies around the solar system, and fell inwards from any direction. This one was photographed by Malcolm Hartley in Australia on 4 November 1983 and detected six days later by IRAS, the first space telescope to survey the sky in infrared light, which sees the warmth of dust. It goes around the Sun every 21.5 years; its perihelion of this apparition falls on 27 November 2026, 1.27 au from the Sun.',
      'Les huit planètes tournent toutes autour du Soleil dans le même sens, trace du disque plat de gaz et de poussière en rotation où elles sont nées. La comète Hartley-IRAS fait l’inverse : son orbite est rétrograde. Les comètes le peuvent, car beaucoup se sont formées ou ont été dispersées loin de ce disque, dans le nuage de Oort, une immense sphère de corps glacés autour du Système solaire, et sont retombées vers l’intérieur depuis n’importe quelle direction. Celle-ci a été photographiée par Malcolm Hartley en Australie le 4 novembre 1983, puis détectée six jours plus tard par IRAS, le premier télescope spatial à cartographier le ciel en infrarouge, qui voit la chaleur de la poussière. Elle fait le tour du Soleil en 21,5 ans ; son périhélie de ce passage tombe le 27 novembre 2026, à 1,27 ua du Soleil.',
    ),
    faq: [
      {
        q: L('Do other comets go backwards?', 'D’autres comètes tournent-elles à l’envers ?'),
        a: L(
          'Yes: Halley’s Comet is the best known; many long-period comets too, since they arrive from every direction.',
          'Oui : la comète de Halley est la plus connue ; beaucoup de comètes à longue période aussi, puisqu’elles arrivent de toutes les directions.',
        ),
      },
      {
        q: L('Can I see Hartley-IRAS?', 'Peut-on voir Hartley-IRAS ?'),
        a: L(
          'Only with a telescope: it should reach only about magnitude 11 in this apparition.',
          'Seulement au télescope : elle ne devrait atteindre qu’environ la magnitude 11 lors de ce passage.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'comet:hartley-iras', follow: true, hideMissions: true },
    related: ['comets', 'halley', 'hartley-2'],
  },
  {
    id: 'neat-169p',
    theme: 'small',
    kind: 'planet',
    target: 'comet:neat-169p',
    slug: L('where-is-comet-169p-neat', 'ou-est-la-comete-169p-neat'),
    question: L('Where is Comet 169P/NEAT now?', 'Où est la comète 169P/NEAT ?'),
    lead: L(
      'Comet 169P/NEAT, first taken for an asteroid, is a weakly active comet that goes around the Sun every 4.2 years; its live distance is computed below.',
      'La comète 169P/NEAT, d’abord prise pour un astéroïde, est une comète peu active qui fait le tour du Soleil en 4,2 ans ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Comet 169P/NEAT from the Sun and the Earth: a faint comet that looked like an asteroid, source of the Alpha Capricornids.',
      'Distance en direct de la comète 169P/NEAT au Soleil et à la Terre : une comète faible qui ressemblait à un astéroïde, source des Alpha Capricornides.',
    ),
    intro: L(
      'The line between comets and asteroids is not as sharp as it seems. 169P/NEAT was found on 15 March 2002 by the Near-Earth Asteroid Tracking survey, which hunts for asteroids that come near the Earth, and at first it looked like one: a point of light with no fuzzy head. Yet it is a comet, only a weakly active one, with a faint coma, the cloud of gas and dust that marks a comet. After many passes near the Sun, a comet can lose most of the ice near its surface and become almost inactive, nearly impossible to tell from a rocky asteroid. Its past is written in the sky: the dust it shed long ago makes the Alpha Capricornid shooting stars at the end of July. In 2026 it passed 0.17 au from the Earth on 11 August.',
      'La frontière entre comètes et astéroïdes n’est pas aussi nette qu’il y paraît. 169P/NEAT a été trouvée le 15 mars 2002 par le relevé NEAT, qui traque les astéroïdes passant près de la Terre, et elle ressemblait d’abord à l’un d’eux : un point lumineux sans tête floue. C’est pourtant une comète, simplement peu active, avec une faible chevelure, le nuage de gaz et de poussière qui signe une comète. Après de nombreux passages près du Soleil, une comète peut perdre l’essentiel de la glace proche de sa surface et devenir presque inactive, très difficile à distinguer d’un astéroïde rocheux. Son passé est écrit dans le ciel : la poussière qu’elle a perdue autrefois donne les étoiles filantes des Alpha Capricornides, fin juillet. En 2026, elle est passée à 0,17 ua de la Terre le 11 août.',
    ),
    faq: [
      {
        q: L('Could 169P/NEAT hit the Earth?', '169P/NEAT pourrait-elle frapper la Terre ?'),
        a: L(
          'Its 2026 approach, 0.17 au, was still about 25 million km, some 65 times the distance of the Moon.',
          'Son approche de 2026, à 0,17 ua, se faisait encore à environ 25 millions de km, quelque 65 fois la distance de la Lune.',
        ),
      },
      {
        q: L(
          'Are the Alpha Capricornids worth watching?',
          'Les Alpha Capricornides valent-elles le coup d’œil ?',
        ),
        a: L(
          'They are a modest shower, a few meteors per hour, but known for slow, bright fireballs.',
          'C’est une pluie modeste, quelques étoiles filantes par heure, mais connue pour ses bolides lents et brillants.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'comet:neat-169p', follow: true, hideMissions: true },
    related: ['comets', 'asteroids', 'encke'],
  },
  {
    id: 'mcnaught-220p',
    theme: 'small',
    kind: 'planet',
    target: 'comet:mcnaught-220p',
    slug: L('where-is-comet-220p-mcnaught', 'ou-est-la-comete-220p-mcnaught'),
    question: L('Where is Comet 220P/McNaught now?', 'Où est la comète 220P/McNaught ?'),
    lead: L(
      'Comet 220P/McNaught goes around the Sun every 5.5 years and had large outbursts around its 2026 perihelion; its live distance is computed below.',
      'La comète 220P/McNaught fait le tour du Soleil en 5,5 ans et a connu de forts sursauts autour de son périhélie de 2026 ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Comet 220P/McNaught from the Sun and the Earth, a small periodic comet that had big outbursts in 2026.',
      'Distance en direct de la comète 220P/McNaught au Soleil et à la Terre, une petite comète périodique aux forts sursauts en 2026.',
    ),
    intro: L(
      'Robert McNaught, who found dozens of comets at Siding Spring Observatory in Australia, discovered this one on 20 May 2004; it goes around the Sun every 5.5 years. In 2026 it passed perihelion on 14 June, and outbursts in late May and on 5 August made it hundreds of times brighter for a while. Astronomers measure such jumps in magnitudes: each step of one magnitude is about 2.5 times in brightness, so 5 magnitudes are a factor of 100. An outburst does not mean the comet has grown: a small part of its surface gives way, releasing a cloud of fresh dust that reflects sunlight over a huge area, then spreads out and fades over days or weeks. The live view follows it as it moves away from the Sun.',
      'Robert McNaught, qui a trouvé des dizaines de comètes à l’observatoire de Siding Spring, en Australie, a découvert celle-ci le 20 mai 2004 ; elle fait le tour du Soleil en 5,5 ans. En 2026, elle a franchi son périhélie le 14 juin, et des sursauts fin mai et le 5 août l’ont rendue pour un temps des centaines de fois plus brillante. Les astronomes mesurent ces bonds en magnitudes : chaque magnitude correspond à environ 2,5 fois en éclat, si bien que 5 magnitudes font un facteur 100. Un sursaut ne veut pas dire que la comète a grandi : une petite partie de sa surface cède, libérant un nuage de poussière fraîche qui renvoie la lumière du Soleil sur une immense surface, puis s’étale et pâlit en quelques jours ou semaines. La vue en direct la suit tandis qu’elle s’éloigne du Soleil.',
    ),
    faq: [
      {
        q: L(
          'Is it the same McNaught as the great comet of 2007?',
          'Est-ce la même McNaught que la grande comète de 2007 ?',
        ),
        a: L(
          'Same discoverer, different comet: the 2007 one, C/2006 P1, was a long-period comet; 220P is a small periodic one.',
          'Même découvreur, autre comète : celle de 2007, C/2006 P1, était une comète à longue période ; 220P est une petite comète périodique.',
        ),
      },
      {
        q: L('Can I see 220P?', 'Peut-on voir 220P ?'),
        a: L(
          'Only with a telescope, even after its outbursts.',
          'Seulement au télescope, même après ses sursauts.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'comet:mcnaught-220p', follow: true, hideMissions: true },
    related: ['comets', 'schwassmann-wachmann-1', 'pons-brooks'],
  },
  {
    id: 'bernardinelli-bernstein',
    theme: 'small',
    kind: 'planet',
    target: 'comet:bernardinelli-bernstein',
    slug: L('where-is-comet-bernardinelli-bernstein', 'ou-est-la-comete-bernardinelli-bernstein'),
    question: L('Where is Comet Bernardinelli-Bernstein now?', 'Où est la comète Bernardinelli-Bernstein ?'),
    lead: L(
      'Comet Bernardinelli-Bernstein has the largest nucleus ever seen in a comet, about 130 km across, and is falling towards the Sun from the Oort cloud; its live distance is computed below.',
      'La comète Bernardinelli-Bernstein a le plus grand noyau jamais vu chez une comète, environ 130 km, et tombe vers le Soleil depuis le nuage de Oort ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Comet Bernardinelli-Bernstein, the largest comet nucleus known, from the Sun and the Earth, on its way in from the Oort cloud.',
      'Distance en direct de la comète Bernardinelli-Bernstein, le plus grand noyau de comète connu, au Soleil et à la Terre, en route depuis le nuage de Oort.',
    ),
    intro: L(
      'Far beyond the planets, a vast cloud of icy bodies surrounds the solar system: the Oort cloud, too distant to be seen directly. Now and then, a passing star or the pull of our galaxy nudges one of these bodies onto a long fall towards the Sun, and it becomes a comet. Bernardinelli-Bernstein is one of them. Pedro Bernardinelli and Gary Bernstein found it in 2021 in archive images of the Dark Energy Survey, and in 2022 the Hubble Space Telescope showed that its nucleus is about 130 km across, some 50 times larger than most comets. It was spotted unusually early, while still very far away, so astronomers can watch an Oort cloud comet slowly warm up for years. It will pass closest to the Sun around January 2031, at about 10.9 au.',
      'Bien au-delà des planètes, un vaste nuage de corps glacés entoure le Système solaire : le nuage de Oort, trop lointain pour être vu directement. De temps en temps, une étoile qui passe ou l’attraction de notre galaxie pousse l’un de ces corps dans une longue chute vers le Soleil, et il devient une comète. Bernardinelli-Bernstein en fait partie. Pedro Bernardinelli et Gary Bernstein l’ont trouvée en 2021 dans des images d’archive du Dark Energy Survey, et en 2022 le télescope spatial Hubble a montré que son noyau mesure environ 130 km, quelque 50 fois plus que la plupart des comètes. Elle a été repérée exceptionnellement tôt, encore très loin, si bien que les astronomes peuvent regarder une comète du nuage de Oort se réchauffer lentement pendant des années. Elle passera au plus près du Soleil vers janvier 2031, à environ 10,9 ua.',
    ),
    faq: [
      {
        q: L('Will it become a bright comet?', 'Deviendra-t-elle une comète brillante ?'),
        a: L(
          'No: even at its closest it stays just beyond Saturn’s orbit, too far from the Sun and the Earth, so it will remain a telescope target.',
          'Non : même au plus près, elle reste juste au-delà de l’orbite de Saturne, trop loin du Soleil et de la Terre ; elle restera une cible pour télescope.',
        ),
      },
      {
        q: L('How can Hubble measure a hidden nucleus?', 'Comment Hubble mesure-t-il un noyau caché ?'),
        a: L(
          'Astronomers subtracted the glow of the surrounding coma from Hubble’s images, leaving the light of the nucleus, then worked out its size from how much light it reflects.',
          'Les astronomes ont soustrait des images de Hubble la lueur de la chevelure qui l’entoure, gardant la lumière du noyau, puis en ont déduit sa taille d’après la lumière qu’il renvoie.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'comet:bernardinelli-bernstein', follow: true, hideMissions: true },
    related: ['comets', 'hale-bopp', 'saturn'],
  },
  {
    id: 'bok-2026-a2',
    theme: 'small',
    kind: 'planet',
    target: 'comet:bok-2026-a2',
    slug: L('where-is-comet-bok-2026-a2', 'ou-est-la-comete-bok-2026-a2'),
    question: L('Where is Comet Bok (C/2026 A2) now?', 'Où est la comète Bok (C/2026 A2) ?'),
    lead: L(
      'Comet Bok (C/2026 A2), found in January 2026, comes from the outer solar system on a very elongated orbit; its live distance is computed below.',
      'La comète Bok (C/2026 A2), trouvée en janvier 2026, vient des confins du Système solaire sur une orbite très allongée ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Comet Bok (C/2026 A2) from the Sun and the Earth, and what a comet’s designation such as C/2026 A2 means.',
      'Distance en direct de la comète Bok (C/2026 A2) au Soleil et à la Terre, et ce que signifie une désignation de comète comme C/2026 A2.',
    ),
    intro: L(
      'Every new comet gets a designation that tells its story in a few characters. In C/2026 A2, the C means a comet that is not periodic, one that takes more than 200 years to go around the Sun or never comes back; a P would mean a periodic comet. Then come the year of discovery, 2026, and a letter for the half-month: A stands for 1 to 15 January. The final number says it was the second comet announced in that half-month. The name in brackets honours the discoverer, here the Bok telescope at Kitt Peak, Arizona, which first reported it on 15 January 2026. This comet arrives from the outer solar system on a very elongated orbit; its perihelion of 22 December 2026 lies 1.94 au from the Sun, outside the Earth’s orbit.',
      'Chaque nouvelle comète reçoit une désignation qui raconte son histoire en quelques caractères. Dans C/2026 A2, le C désigne une comète non périodique, qui met plus de 200 ans à faire le tour du Soleil ou ne revient jamais ; un P désignerait une comète périodique. Viennent ensuite l’année de découverte, 2026, et une lettre pour la quinzaine : A correspond au 1er au 15 janvier. Le nombre final indique que c’est la deuxième comète annoncée dans cette quinzaine. Le nom entre parenthèses honore le découvreur, ici le télescope Bok de Kitt Peak, en Arizona, qui l’a signalée pour la première fois le 15 janvier 2026. Cette comète arrive des confins du Système solaire sur une orbite très allongée ; son périhélie du 22 décembre 2026 se trouve à 1,94 ua du Soleil, à l’extérieur de l’orbite terrestre.',
    ),
    faq: [
      {
        q: L('Can I see Comet Bok?', 'Peut-on voir la comète Bok ?'),
        a: L(
          'Only with a telescope: its perihelion stays outside the Earth’s orbit, so it does not get very bright.',
          'Seulement au télescope : son périhélie reste à l’extérieur de l’orbite terrestre, elle ne devient donc pas très brillante.',
        ),
      },
      {
        q: L('Why is a telescope named Bok?', 'Pourquoi un télescope s’appelle-t-il Bok ?'),
        a: L(
          'It honours the astronomer Bart Bok, known for his studies of the Milky Way and of the small dark clouds now called Bok globules.',
          'Il rend hommage à l’astronome Bart Bok, connu pour ses travaux sur la Voie lactée et les petits nuages sombres appelés globules de Bok.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'comet:bok-2026-a2', follow: true, hideMissions: true },
    related: ['comets', 'atlas-2024-j3', 'hale-bopp'],
  },
  {
    id: 'atlas-2024-j3',
    theme: 'small',
    kind: 'planet',
    target: 'comet:atlas-2024-j3',
    slug: L('where-is-comet-atlas-2024-j3', 'ou-est-la-comete-atlas-2024-j3'),
    question: L('Where is Comet ATLAS (C/2024 J3) now?', 'Où est la comète ATLAS (C/2024 J3) ?'),
    lead: L(
      'Comet ATLAS (C/2024 J3) stays far from the Sun, beyond the asteroid belt, on a nearly parabolic orbit; its live distance is computed below.',
      'La comète ATLAS (C/2024 J3) reste loin du Soleil, au-delà de la ceinture d’astéroïdes, sur une orbite presque parabolique ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Comet ATLAS (C/2024 J3) from the Sun and the Earth, a distant comet on a nearly parabolic orbit.',
      'Distance en direct de la comète ATLAS (C/2024 J3) au Soleil et à la Terre, une comète lointaine sur une orbite presque parabolique.',
    ),
    intro: L(
      'Orbits come in shapes. A circle and an ellipse are closed: the body comes back. A parabola is the limit case, an orbit just barely open, and a hyperbola is fully open: the body leaves for good. Comets from the Oort cloud fall in from so far away that their orbits near the Sun look almost like parabolas, though most are extremely long ellipses whose return takes many thousands of years. C/2024 J3 is such a comet. The ATLAS survey found it in Chile on 6 May 2024, more than two years before its perihelion of 25 November 2026, which lies 3.87 au from the Sun, beyond the asteroid belt. Comets this far out are faint, but they show that activity can start long before a comet nears the Earth.',
      'Les orbites ont des formes. Le cercle et l’ellipse sont fermés : l’objet revient. La parabole est le cas limite, une orbite tout juste ouverte, et l’hyperbole est franchement ouverte : l’objet s’en va pour toujours. Les comètes du nuage de Oort tombent de si loin que leurs orbites, près du Soleil, ressemblent presque à des paraboles, même si la plupart sont des ellipses extrêmement allongées dont le retour prend des milliers d’années. C/2024 J3 est l’une de ces comètes. Le relevé ATLAS l’a trouvée au Chili le 6 mai 2024, plus de deux ans avant son périhélie du 25 novembre 2026, situé à 3,87 ua du Soleil, au-delà de la ceinture d’astéroïdes. Si loin, les comètes sont faibles, mais elles montrent que l’activité peut commencer bien avant qu’une comète approche de la Terre.',
    ),
    faq: [
      {
        q: L('Can I see C/2024 J3?', 'Peut-on voir C/2024 J3 ?'),
        a: L(
          'Only with a telescope, throughout this apparition: it never comes closer to the Sun than the outer edge of the asteroid belt.',
          'Seulement au télescope, pendant tout ce passage : elle ne s’approche jamais du Soleil plus que le bord extérieur de la ceinture d’astéroïdes.',
        ),
      },
      {
        q: L('Why are so many comets called ATLAS?', 'Pourquoi tant de comètes s’appellent-elles ATLAS ?'),
        a: L(
          'ATLAS is a network of telescopes that scans the sky every night for asteroids that could hit the Earth, and finds many comets along the way; they carry its name.',
          'ATLAS est un réseau de télescopes qui balaie le ciel chaque nuit à la recherche d’astéroïdes pouvant frapper la Terre, et trouve au passage de nombreuses comètes, qui portent son nom.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'comet:atlas-2024-j3', follow: true, hideMissions: true },
    related: ['comets', 'atlas-2024-t5', 'bernardinelli-bernstein'],
  },
  {
    id: 'atlas-2024-t5',
    theme: 'small',
    kind: 'planet',
    target: 'comet:atlas-2024-t5',
    slug: L('where-is-comet-atlas-2024-t5', 'ou-est-la-comete-atlas-2024-t5'),
    question: L('Where is Comet ATLAS (C/2024 T5) now?', 'Où est la comète ATLAS (C/2024 T5) ?'),
    lead: L(
      'Comet ATLAS (C/2024 T5), found in October 2024, has its perihelion on 6 May 2027 far from the Sun, beyond the asteroid belt; its live distance is computed below.',
      'La comète ATLAS (C/2024 T5), trouvée en octobre 2024, a son périhélie le 6 mai 2027 loin du Soleil, au-delà de la ceinture d’astéroïdes ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Comet ATLAS (C/2024 T5) from the Sun and the Earth, a distant comet watched years before its 2027 perihelion.',
      'Distance en direct de la comète ATLAS (C/2024 T5) au Soleil et à la Terre, une comète lointaine suivie des années avant son périhélie de 2027.',
    ),
    intro: L(
      'Sky surveys now find comets years before they reach the inner solar system. C/2024 T5 was discovered on 2 October 2024 by the ATLAS survey’s telescope in South Africa, more than two and a half years before its perihelion of 6 May 2027, which lies 3.84 au from the Sun, beyond the asteroid belt. Such an early warning lets astronomers measure the orbit precisely and watch how a comet wakes up. Near the Earth, comets become active as water ice turns to gas; that far from the Sun it is too cold for that, so the activity of distant comets is thought to come from ices that turn to gas at lower temperatures. Following comets like this one tells astronomers which ices they hold.',
      'Les relevés du ciel trouvent désormais les comètes des années avant qu’elles atteignent le Système solaire intérieur. C/2024 T5 a été découverte le 2 octobre 2024 par le télescope du relevé ATLAS en Afrique du Sud, plus de deux ans et demi avant son périhélie du 6 mai 2027, situé à 3,84 ua du Soleil, au-delà de la ceinture d’astéroïdes. Une alerte aussi précoce permet de mesurer précisément l’orbite et de regarder une comète se réveiller. Près de la Terre, les comètes s’animent quand la glace d’eau se change en gaz ; si loin du Soleil, il fait trop froid pour cela, et l’activité des comètes lointaines viendrait de glaces qui se changent en gaz à plus basse température. Suivre des comètes comme celle-ci renseigne les astronomes sur les glaces qu’elles renferment.',
    ),
    faq: [
      {
        q: L('Can I see C/2024 T5?', 'Peut-on voir C/2024 T5 ?'),
        a: L(
          'Only with a telescope, throughout this apparition: it stays far from the Sun and the Earth.',
          'Seulement au télescope, pendant tout ce passage : elle reste loin du Soleil et de la Terre.',
        ),
      },
      {
        q: L('What does T5 mean?', 'Que signifie T5 ?'),
        a: L(
          'T is the half-month of discovery, 1 to 15 October, and 5 means it was the fifth comet announced in that half-month.',
          'T désigne la quinzaine de la découverte, du 1er au 15 octobre, et 5 indique que c’était la cinquième comète annoncée dans cette quinzaine.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'comet:atlas-2024-t5', follow: true, hideMissions: true },
    related: ['comets', 'atlas-2024-j3', 'bok-2026-a2'],
  },
  {
    id: 'leonard-2026-r2',
    theme: 'small',
    kind: 'planet',
    target: 'comet:leonard-2026-r2',
    slug: L('where-is-comet-leonard-2026-r2', 'ou-est-la-comete-leonard-2026-r2'),
    question: L('Where is Comet Leonard (P/2026 R2) now?', 'Où est la comète Leonard (P/2026 R2) ?'),
    lead: L(
      'Comet Leonard (P/2026 R2), found in September 2026, is a newly discovered periodic comet that goes around the Sun in about 22 years; its live distance is computed below.',
      'La comète Leonard (P/2026 R2), trouvée en septembre 2026, est une comète périodique tout juste découverte qui fait le tour du Soleil en 22 ans environ ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Comet Leonard (P/2026 R2), a periodic comet discovered in 2026, from the Sun and the Earth.',
      'Distance en direct de la comète Leonard (P/2026 R2), une comète périodique découverte en 2026, au Soleil et à la Terre.',
    ),
    intro: L(
      'New comets are found every year, and some of them have been passing by unseen for centuries. Comet Leonard was discovered on 14 September 2026 by the Catalina Sky Survey in Arizona, a programme that searches for asteroids coming near the Earth, and named after Gregory Leonard, the observer who spotted it. Its designation starts with P: it is a periodic comet, coming back in about 22 years. It reached perihelion on 25 October 2026, 0.79 au from the Sun, inside the Earth’s orbit. Unlike a numbered comet such as 1P/Halley, it has no number yet: periodic comets are usually numbered once a second return has been observed. Until then, its orbit is known from the weeks of observations made since its discovery.',
      'De nouvelles comètes sont trouvées chaque année, et certaines passent sans être vues depuis des siècles. La comète Leonard a été découverte le 14 septembre 2026 par le Catalina Sky Survey, en Arizona, un programme qui cherche les astéroïdes passant près de la Terre, et nommée d’après Gregory Leonard, l’observateur qui l’a repérée. Sa désignation commence par P : c’est une comète périodique, qui revient en 22 ans environ. Elle a atteint son périhélie le 25 octobre 2026, à 0,79 ua du Soleil, à l’intérieur de l’orbite terrestre. Contrairement à une comète numérotée comme 1P/Halley, elle n’a pas encore de numéro : les comètes périodiques sont en général numérotées une fois un deuxième passage observé. D’ici là, son orbite est connue d’après les semaines d’observations faites depuis sa découverte.',
    ),
    faq: [
      {
        q: L('Can I see Comet Leonard?', 'Peut-on voir la comète Leonard ?'),
        a: L('Only with a telescope.', 'Seulement au télescope.'),
      },
      {
        q: L(
          'Is it the same as the bright Comet Leonard of 2021?',
          'Est-ce la même que la brillante comète Leonard de 2021 ?',
        ),
        a: L(
          'No: that one, C/2021 A1, was a long-period comet also found by Gregory Leonard; P/2026 R2 is a different, periodic comet.',
          'Non : celle-là, C/2021 A1, était une comète à longue période trouvée elle aussi par Gregory Leonard ; P/2026 R2 est une autre comète, périodique.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'comet:leonard-2026-r2', follow: true, hideMissions: true },
    related: ['comets', 'encke', 'hartley-iras'],
  },
];
