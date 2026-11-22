/** Guide pages of the moons of Mars, Uranus, Neptune and Pluto (theme `moons`). */
import type { Topic } from './topics';

const L = (en: string, fr: string): { en: string; fr: string } => ({ en, fr });

export const OUTER_MOON_TOPICS: readonly Topic[] = [
  // ------------------------------------------------------------------ Mars
  {
    id: 'phobos',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'phobos',
    slug: L('where-is-phobos', 'ou-est-phobos'),
    question: L('Where is Phobos now?', 'Où est Phobos ?'),
    lead: L(
      'Phobos, the larger of the two moons of Mars, goes around the planet in about seven and a half hours, faster than Mars turns; its live position is computed below.',
      'Phobos, la plus grande des deux lunes de Mars, fait le tour de la planète en sept heures et demie environ, plus vite que Mars ne tourne ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live position of Phobos, the larger moon of Mars: its distance from the centre of Mars and from the Earth, and its speed around the planet.',
      'Position en direct de Phobos, la plus grande lune de Mars : sa distance au centre de Mars et à la Terre, et sa vitesse autour de la planète.',
    ),
    intro: L(
      'Phobos was discovered in 1877 by the American astronomer Asaph Hall, a few days after its sister Deimos. It is a dark, lumpy rock only about 22 km across, too small for its own gravity to make it round. It orbits less than 6,000 km above the Martian surface, so close that it completes a lap in 7.65 hours while Mars takes almost 25 hours to turn once. Seen from the ground, Phobos therefore rises in the west and sets in the east, twice a day. The tides it raises on Mars act as a brake: they slowly pull Phobos inward, a little closer every year. In some tens of millions of years it should be torn apart into a ring or crash onto Mars.',
      'Phobos a été découverte en 1877 par l’astronome américain Asaph Hall, quelques jours après sa sœur Déimos. C’est un rocher sombre et bosselé d’environ 22 km seulement, trop petit pour que sa propre gravité le rende rond. Elle tourne à moins de 6 000 km au-dessus du sol martien, si près qu’elle boucle un tour en 7,65 heures, alors que Mars met près de 25 heures à tourner sur elle-même. Vue du sol, Phobos se lève donc à l’ouest et se couche à l’est, deux fois par jour. Les marées qu’elle soulève sur Mars agissent comme un frein : elles la rapprochent lentement de la planète, un peu plus chaque année. D’ici quelques dizaines de millions d’années, elle devrait se briser en un anneau ou s’écraser sur Mars.',
    ),
    faq: [
      {
        q: L('Where do Phobos and Deimos come from?', 'D’où viennent Phobos et Déimos ?'),
        a: L(
          'Nobody knows yet: they may be captured asteroids, or debris thrown out by a giant impact on Mars. Bringing back a sample of Phobos is the goal of JAXA’s MMX mission.',
          'On ne le sait pas encore : ce sont peut-être des astéroïdes capturés, ou des débris projetés par un impact géant sur Mars. Rapporter un échantillon de Phobos est le but de la mission MMX de la JAXA.',
        ),
      },
      {
        q: L('What is the big crater on Phobos?', 'Quel est le grand cratère de Phobos ?'),
        a: L(
          'Stickney, named after Asaph Hall’s wife, Angeline Stickney. It covers a large part of one side of the moon; the impact that dug it nearly broke Phobos apart.',
          'Stickney, du nom de jeune fille de l’épouse d’Asaph Hall, Angeline Stickney. Il couvre une grande partie d’une face de la lune ; l’impact qui l’a creusé a failli briser Phobos.',
        ),
      },
    ],
    view: { view: 'mars', sel: 'phobos', follow: true, hideMissions: true },
    related: ['mars-orbiters', 'mmx', 'deimos'],
  },
  {
    id: 'deimos',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'deimos',
    slug: L('where-is-deimos', 'ou-est-deimos'),
    question: L('Where is Deimos now?', 'Où est Déimos ?'),
    lead: L(
      'Deimos, the smaller and outer moon of Mars, takes about 30 hours to go around the planet; its live position is computed below.',
      'Déimos, la plus petite et la plus lointaine des lunes de Mars, met environ 30 heures à faire le tour de la planète ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live position of Deimos, the small outer moon of Mars: its distance from the centre of Mars and from the Earth, and its speed around the planet.',
      'Position en direct de Déimos, la petite lune extérieure de Mars : sa distance au centre de Mars et à la Terre, et sa vitesse autour de la planète.',
    ),
    intro: L(
      'Deimos was discovered in August 1877 by Asaph Hall, a few days before Phobos. About 12 km across, it is one of the smallest moons in the solar system, smoothed by a thick blanket of dust. It orbits about 23,500 km from the centre of Mars and takes 30.3 hours for one lap, just a little longer than a Martian day of 24.6 hours. Because the moon and the ground beneath it move almost together, Deimos creeps very slowly across the Martian sky: it rises in the east and stays up for more than two days before setting. Being slightly beyond the distance where an orbit matches the planet’s spin, it is pushed very gently outward by tides, unlike Phobos, which falls inward.',
      'Déimos a été découverte en août 1877 par Asaph Hall, quelques jours avant Phobos. Avec environ 12 km de diamètre, c’est l’une des plus petites lunes du système solaire, adoucie par une épaisse couche de poussière. Elle tourne à environ 23 500 km du centre de Mars et met 30,3 heures pour un tour, à peine plus qu’une journée martienne de 24,6 heures. Comme la lune et le sol au-dessous d’elle avancent presque ensemble, Déimos traverse très lentement le ciel martien : elle se lève à l’est et reste visible plus de deux jours avant de se coucher. Placée un peu au-delà de la distance où une orbite suit la rotation de la planète, elle est très doucement repoussée vers l’extérieur par les marées, au contraire de Phobos, qui se rapproche.',
    ),
    faq: [
      {
        q: L('What do the names Phobos and Deimos mean?', 'Que signifient les noms Phobos et Déimos ?'),
        a: L(
          'In Greek, fear and dread: they are the sons of Ares, the god of war, whom the Romans called Mars.',
          'En grec, la peur et la terreur : ce sont les fils d’Arès, le dieu de la guerre, que les Romains appelaient Mars.',
        ),
      },
      {
        q: L('Will MMX visit Deimos?', 'MMX visitera-t-elle Déimos ?'),
        a: L(
          'JAXA’s MMX plans to observe Deimos during flybys, but it will land only on Phobos to collect its sample.',
          'La sonde MMX de la JAXA prévoit d’observer Déimos lors de survols, mais elle ne se posera que sur Phobos pour y prélever son échantillon.',
        ),
      },
    ],
    view: { view: 'mars', sel: 'deimos', follow: true, hideMissions: true },
    related: ['mars-distance', 'mmx', 'phobos'],
  },
  // ------------------------------------------------------------------ Uranus
  {
    id: 'miranda',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'moon:miranda',
    slug: L('where-is-miranda', 'ou-est-miranda'),
    question: L('Where is Miranda now?', 'Où est Miranda ?'),
    lead: L(
      'Miranda, the smallest and innermost of the five large moons of Uranus, goes around the planet in about a day and a half; its live position is computed below.',
      'Miranda, la plus petite et la plus proche des cinq grandes lunes d’Uranus, fait le tour de la planète en un jour et demi environ ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live position of Miranda, the patchwork moon of Uranus: its distance from Uranus and from the Earth, and its speed around the planet.',
      'Position en direct de Miranda, la lune rapiécée d’Uranus : sa distance à Uranus et à la Terre, et sa vitesse autour de la planète.',
    ),
    intro: L(
      'Miranda was discovered in 1948 by Gerard Kuiper. It is an icy moon about 470 km across, named, like the other moons of Uranus, after a character of Shakespeare: the heroine of The Tempest. When Voyager 2 flew past in January 1986, it revealed one of the strangest surfaces in the solar system: old cratered plains next to huge oval regions striped with ridges and grooves, as if pieces had been stitched together, and cliffs many kilometres high. Planetary scientists think the ice inside Miranda was once warmed, perhaps by tides when its orbit was different, so that warmer ice rose and reshaped the surface before the moon froze again.',
      'Miranda a été découverte en 1948 par Gerard Kuiper. C’est une lune glacée d’environ 470 km de diamètre qui porte, comme les autres lunes d’Uranus, le nom d’un personnage de Shakespeare : l’héroïne de La Tempête. Lors du survol de Voyager 2 en janvier 1986, elle a révélé l’une des surfaces les plus étranges du système solaire : de vieilles plaines criblées de cratères à côté d’immenses régions ovales striées de crêtes et de sillons, comme des morceaux cousus ensemble, et des falaises hautes de plusieurs kilomètres. Les planétologues pensent que la glace de Miranda a été réchauffée autrefois, peut-être par les marées quand son orbite était différente, si bien que de la glace plus chaude est remontée et a remodelé la surface avant que la lune ne gèle de nouveau.',
    ),
    faq: [
      {
        q: L('Has any spacecraft orbited Uranus?', 'Une sonde a-t-elle déjà tourné autour d’Uranus ?'),
        a: L(
          'No. Voyager 2 is the only spacecraft to have visited Uranus, during a single flyby in 1986, and it saw only the southern half of Miranda, the half then lit by the Sun.',
          'Non. Voyager 2 est la seule sonde à avoir visité Uranus, lors d’un unique survol en 1986, et elle n’a vu que la moitié sud de Miranda, celle qu’éclairait alors le Soleil.',
        ),
      },
      {
        q: L('Can I see Miranda with a telescope?', 'Peut-on voir Miranda au télescope ?'),
        a: L(
          'Hardly: it is small, faint and lost in the glare of Uranus. Only large telescopes show it, as a tiny dot next to the planet.',
          'Difficilement : elle est petite, faible et noyée dans l’éclat d’Uranus. Seuls de grands télescopes la montrent, comme un minuscule point près de la planète.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'moon:miranda', follow: true, hideMissions: true },
    related: ['uranus', 'voyager-2', 'ariel'],
  },
  {
    id: 'ariel',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'moon:ariel',
    slug: L('where-is-ariel', 'ou-est-ariel'),
    question: L('Where is Ariel now?', 'Où est Ariel ?'),
    lead: L(
      'Ariel, one of the five large moons of Uranus, circles the planet above its equator in about two and a half days; its live position is computed below.',
      'Ariel, l’une des cinq grandes lunes d’Uranus, tourne au-dessus de l’équateur de la planète en deux jours et demi environ ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live position of Ariel, moon of Uranus: its distance from Uranus and from the Earth, its speed, and why its seasons last 42 years.',
      'Position en direct d’Ariel, lune d’Uranus : sa distance à Uranus et à la Terre, sa vitesse, et pourquoi ses saisons durent 42 ans.',
    ),
    intro: L(
      'Ariel was discovered in 1851 by the English astronomer William Lassell, on the same nights as Umbriel. About 1,160 km across, it is the brightest of the large moons of Uranus, with a surface of ice crossed by long valleys and fewer craters than its neighbours, a sign that it was reshaped more recently. Its most striking feature comes from its planet: Uranus is tipped on its side, and its large moons orbit above its equator, so they share that tilt. As Uranus travels around the Sun in 84 years, each pole of Ariel faces the Sun for about 42 years, then plunges into a night just as long. Voyager 2 photographed the southern half in 1986, when it was summer there.',
      'Ariel a été découverte en 1851 par l’astronome anglais William Lassell, les mêmes nuits qu’Umbriel. Avec environ 1 160 km de diamètre, c’est la plus brillante des grandes lunes d’Uranus, avec une surface de glace traversée de longues vallées et moins de cratères que ses voisines, signe qu’elle a été remodelée plus récemment. Sa particularité la plus frappante vient de sa planète : Uranus est couchée sur le côté et ses grandes lunes tournent au-dessus de son équateur, si bien qu’elles partagent cette inclinaison. Comme Uranus fait le tour du Soleil en 84 ans, chaque pôle d’Ariel reste face au Soleil environ 42 ans, puis plonge dans une nuit tout aussi longue. Voyager 2 en a photographié la moitié sud en 1986, quand c’était l’été là-bas.',
    ),
    faq: [
      {
        q: L(
          'Why are the moons of Uranus named after plays?',
          'Pourquoi les lunes d’Uranus portent-elles des noms de pièces de théâtre ?',
        ),
        a: L(
          'Unlike most moons, named after Greek and Roman myths, those of Uranus take their names from characters of Shakespeare and Alexander Pope; Ariel is a spirit in The Tempest and in Pope’s poem The Rape of the Lock.',
          'Contrairement à la plupart des lunes, qui portent des noms de la mythologie gréco-romaine, celles d’Uranus tirent leur nom de personnages de Shakespeare et d’Alexander Pope ; Ariel est un esprit de La Tempête et du poème de Pope La Boucle de cheveux enlevée.',
        ),
      },
      {
        q: L('What is Ariel made of?', 'De quoi est faite Ariel ?'),
        a: L(
          'Of water ice mixed with rock, roughly in equal parts, like the other large moons of Uranus.',
          'De glace d’eau mêlée de roche, à peu près à parts égales, comme les autres grandes lunes d’Uranus.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'moon:ariel', follow: true, hideMissions: true },
    related: ['uranus', 'voyager-2', 'umbriel'],
  },
  {
    id: 'umbriel',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'moon:umbriel',
    slug: L('where-is-umbriel', 'ou-est-umbriel'),
    question: L('Where is Umbriel now?', 'Où est Umbriel ?'),
    lead: L(
      'Umbriel, the darkest of the five large moons of Uranus, goes around the planet in about four days; its live position is computed below.',
      'Umbriel, la plus sombre des cinq grandes lunes d’Uranus, fait le tour de la planète en quatre jours environ ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live position of Umbriel, the dark moon of Uranus: its distance from Uranus and from the Earth, and what its craters say about its age.',
      'Position en direct d’Umbriel, la lune sombre d’Uranus : sa distance à Uranus et à la Terre, et ce que ses cratères disent de son âge.',
    ),
    intro: L(
      'Umbriel was discovered in 1851 by William Lassell, together with Ariel. Its name, from Alexander Pope’s poem The Rape of the Lock, comes from the Latin word for shadow, and it suits it: Umbriel is about 1,170 km across, about the size of Ariel, but reflects much less light. Its surface is covered with craters, one beside the other, with almost no valleys or smooth plains. Planetary scientists read such a surface like a clock: craters pile up over time, so a surface packed with them has hardly changed for billions of years. Umbriel seems to have stayed frozen and quiet since its youth, while its neighbour Ariel was reshaped. Near its equator lies a puzzling bright ring, on the floor of a crater called Wunda.',
      'Umbriel a été découverte en 1851 par William Lassell, en même temps qu’Ariel. Son nom, tiré du poème d’Alexander Pope La Boucle de cheveux enlevée, vient du mot latin pour l’ombre, et il lui va bien : Umbriel fait environ 1 170 km de diamètre, autant qu’Ariel, mais renvoie beaucoup moins de lumière. Sa surface est couverte de cratères serrés les uns contre les autres, presque sans vallées ni plaines lisses. Les planétologues lisent une telle surface comme une horloge : les cratères s’accumulent avec le temps, donc une surface qui en est criblée n’a presque pas changé depuis des milliards d’années. Umbriel semble être restée gelée et calme depuis sa jeunesse, tandis que sa voisine Ariel a été remodelée. Près de son équateur se trouve un mystérieux anneau clair, au fond d’un cratère nommé Wunda.',
    ),
    faq: [
      {
        q: L('Why is Umbriel so dark?', 'Pourquoi Umbriel est-elle si sombre ?'),
        a: L(
          'Its ice is probably coated with dark material, perhaps carbon-rich compounds darkened by radiation over billions of years; the exact cause is still debated.',
          'Sa glace est probablement recouverte d’une matière sombre, peut-être des composés riches en carbone noircis par les radiations pendant des milliards d’années ; la cause exacte est encore débattue.',
        ),
      },
      {
        q: L('Who has seen Umbriel up close?', 'Qui a vu Umbriel de près ?'),
        a: L(
          'Only Voyager 2, during its flyby of Uranus in January 1986, and only its southern half, then lit by the Sun.',
          'Seule Voyager 2, lors de son survol d’Uranus en janvier 1986, et seulement sa moitié sud, alors éclairée par le Soleil.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'moon:umbriel', follow: true, hideMissions: true },
    related: ['uranus', 'voyager-2', 'ariel'],
  },
  {
    id: 'titania',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'moon:titania',
    slug: L('where-is-titania', 'ou-est-titania'),
    question: L('Where is Titania now?', 'Où est Titania ?'),
    lead: L(
      'Titania, the largest moon of Uranus, goes around the planet in a little under nine days; its live position is computed below.',
      'Titania, la plus grande lune d’Uranus, fait le tour de la planète en un peu moins de neuf jours ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live position of Titania, the largest moon of Uranus: its distance from Uranus and from the Earth, and its speed around the planet.',
      'Position en direct de Titania, la plus grande lune d’Uranus : sa distance à Uranus et à la Terre, et sa vitesse autour de la planète.',
    ),
    intro: L(
      'Titania was discovered on 11 January 1787 by William Herschel, together with Oberon, six years after he had discovered Uranus itself. About 1,580 km across, it is the largest moon of Uranus, though less than half the size of our Moon. It is named after the queen of the fairies in Shakespeare’s A Midsummer Night’s Dream. Voyager 2 showed in 1986 an icy surface with craters and huge canyons, long cracks that stretch across the moon. A likely explanation is water freezing inside: like ice cubes in a freezer, water swells as it turns to ice, so a moon whose interior froze would have grown slightly and split its crust. Some scientists even wonder whether a thin layer of liquid water survives deep inside.',
      'Titania a été découverte le 11 janvier 1787 par William Herschel, en même temps qu’Obéron, six ans après qu’il eut découvert Uranus. Avec environ 1 580 km de diamètre, c’est la plus grande lune d’Uranus, même si elle fait moins de la moitié de la taille de notre Lune. Elle porte le nom de la reine des fées du Songe d’une nuit d’été de Shakespeare. Voyager 2 a montré en 1986 une surface glacée avec des cratères et d’immenses canyons, de longues fissures qui traversent la lune. Une explication probable est l’eau qui gèle à l’intérieur : comme les glaçons au congélateur, l’eau gonfle en devenant glace, si bien qu’une lune dont l’intérieur a gelé aurait légèrement grossi et fendu sa croûte. Certains chercheurs se demandent même si une fine couche d’eau liquide subsiste en profondeur.',
    ),
    faq: [
      {
        q: L('Can I see Titania with a telescope?', 'Peut-on voir Titania au télescope ?'),
        a: L(
          'Yes, with a good amateur telescope on a dark night: it appears as a faint star near Uranus that changes place from night to night.',
          'Oui, avec un bon télescope d’amateur par une nuit noire : elle apparaît comme une faible étoile près d’Uranus qui change de place d’une nuit à l’autre.',
        ),
      },
      {
        q: L('Will a spacecraft return to Uranus?', 'Une sonde retournera-t-elle vers Uranus ?'),
        a: L(
          'In 2022, American planetary scientists ranked an orbiter with an atmospheric probe for Uranus as their top priority for the next large NASA mission.',
          'En 2022, les planétologues américains ont placé en tête de leurs priorités pour la prochaine grande mission de la NASA un orbiteur d’Uranus accompagné d’une sonde atmosphérique.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'moon:titania', follow: true, hideMissions: true },
    related: ['uranus', 'voyager-2', 'oberon'],
  },
  {
    id: 'oberon',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'moon:oberon',
    slug: L('where-is-oberon', 'ou-est-oberon'),
    question: L('Where is Oberon now?', 'Où est Obéron ?'),
    lead: L(
      'Oberon, the outermost of the five large moons of Uranus, goes around the planet in about 13 and a half days; its live position is computed below.',
      'Obéron, la plus lointaine des cinq grandes lunes d’Uranus, fait le tour de la planète en treize jours et demi environ ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live position of Oberon, the outermost large moon of Uranus: its distance from Uranus and from the Earth, and its speed around the planet.',
      'Position en direct d’Obéron, la plus lointaine des grandes lunes d’Uranus : sa distance à Uranus et à la Terre, et sa vitesse autour de la planète.',
    ),
    intro: L(
      'Oberon was discovered by William Herschel in January 1787, on the same nights as Titania; it is named after the king of the fairies in A Midsummer Night’s Dream. About 1,520 km across, it is the second largest moon of Uranus and the farthest of the five large ones. Its old surface is covered with craters, some with dark floors, as if a darker material had welled up from below. How do we know what such a distant moon is made of? By weighing it: its pull on the orbits of its neighbours, timed from Voyager 2’s images and from telescopes, gives its mass; divided by its volume, that gives its density. Oberon’s density lies between that of ice and that of rock, so it must be a mixture of both.',
      'Obéron a été découverte par William Herschel en janvier 1787, les mêmes nuits que Titania ; elle porte le nom du roi des fées du Songe d’une nuit d’été. Avec environ 1 520 km de diamètre, c’est la deuxième plus grande lune d’Uranus et la plus lointaine des cinq grandes. Sa vieille surface est couverte de cratères, certains au fond sombre, comme si une matière plus foncée était remontée des profondeurs. Comment sait-on de quoi est faite une lune si lointaine ? En la pesant : son attraction sur les orbites de ses voisines, mesurée sur les images de Voyager 2 et au télescope, donne sa masse ; divisée par son volume, elle donne sa densité. Celle d’Obéron se situe entre celle de la glace et celle de la roche : elle doit donc être un mélange des deux.',
    ),
    faq: [
      {
        q: L(
          'How big is Oberon compared with our Moon?',
          'Quelle taille a Obéron par rapport à notre Lune ?',
        ),
        a: L(
          'Its diameter is a little less than half that of our Moon, and it is far less massive, since it contains a lot of ice.',
          'Son diamètre fait un peu moins de la moitié de celui de notre Lune, et elle est bien moins massive, car elle contient beaucoup de glace.',
        ),
      },
      {
        q: L(
          'Which moons of Uranus are visible from the Earth?',
          'Quelles lunes d’Uranus voit-on depuis la Terre ?',
        ),
        a: L(
          'Titania and Oberon, the two largest, are the easiest: a good amateur telescope shows them as faint dots on either side of the planet.',
          'Titania et Obéron, les deux plus grandes, sont les plus faciles : un bon télescope d’amateur les montre comme de faibles points de part et d’autre de la planète.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'moon:oberon', follow: true, hideMissions: true },
    related: ['uranus', 'voyager-2', 'titania'],
  },
  // ------------------------------------------------------------------ Neptune
  {
    id: 'proteus',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'moon:proteus',
    slug: L('where-is-proteus', 'ou-est-protee'),
    question: L('Where is Proteus now?', 'Où est Protée ?'),
    lead: L(
      'Proteus, the second largest moon of Neptune, goes around the planet close to it in a little over a day; its live position is computed below.',
      'Protée, la deuxième plus grande lune de Neptune, tourne près de la planète en un peu plus d’un jour ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live position of Proteus, moon of Neptune: its distance from Neptune and from the Earth, its speed, and why it is not round.',
      'Position en direct de Protée, lune de Neptune : sa distance à Neptune et à la Terre, sa vitesse, et pourquoi elle n’est pas ronde.',
    ),
    intro: L(
      'Proteus was discovered in 1989 in images taken by Voyager 2 as it approached Neptune. Although it is about 420 km across, the second largest moon of Neptune, nobody had spotted it from the Earth: it is very dark and orbits close to the planet, lost in its glare. Proteus is also one of the largest bodies in the solar system that is not round. Why? A body’s gravity pulls all its matter towards its centre; when the body is big enough, this pull wins over the strength of rock and ice and squeezes it into a sphere. Proteus sits just below that limit, so it keeps a lumpy, box-like shape, which the 3D view shows from a shape model built from Voyager 2’s images.',
      'Protée a été découverte en 1989 sur les images prises par Voyager 2 à l’approche de Neptune. Bien qu’elle mesure environ 420 km, deuxième plus grande lune de Neptune, personne ne l’avait repérée depuis la Terre : elle est très sombre et tourne près de la planète, noyée dans son éclat. Protée est aussi l’un des plus grands corps du système solaire à ne pas être ronds. Pourquoi ? La gravité d’un corps attire toute sa matière vers son centre ; quand le corps est assez gros, cette attraction l’emporte sur la solidité de la roche et de la glace et le comprime en sphère. Protée se trouve juste sous cette limite : elle garde une forme bosselée, presque cubique, que la vue 3D montre d’après un modèle de forme tiré des images de Voyager 2.',
    ),
    faq: [
      {
        q: L('Where does the name Proteus come from?', 'D’où vient le nom de Protée ?'),
        a: L(
          'In Greek myth, Proteus is a sea god who could change his shape; the moons of Neptune are named after sea gods and nymphs.',
          'Dans la mythologie grecque, Protée est un dieu de la mer capable de changer de forme ; les lunes de Neptune portent des noms de divinités et de nymphes marines.',
        ),
      },
      {
        q: L('Has any other spacecraft seen Proteus?', 'Une autre sonde a-t-elle vu Protée ?'),
        a: L(
          'No: Voyager 2 is the only spacecraft to have visited Neptune, in August 1989. Since then, Proteus has been observed only from afar, by Hubble.',
          'Non : Voyager 2 est la seule sonde à avoir visité Neptune, en août 1989. Depuis, Protée n’a été observée que de loin, par Hubble.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'moon:proteus', follow: true, hideMissions: true },
    related: ['neptune', 'voyager-2', 'triton'],
  },
  {
    id: 'triton',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'moon:triton',
    slug: L('where-is-triton', 'ou-est-triton'),
    question: L('Where is Triton now?', 'Où est Triton ?'),
    lead: L(
      'Triton, the largest moon of Neptune, goes around the planet in about six days, in the opposite direction to Neptune’s spin; its live position is computed below.',
      'Triton, la plus grande lune de Neptune, fait le tour de la planète en six jours environ, dans le sens inverse de sa rotation ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live position of Triton, Neptune’s largest moon: its distance from Neptune and from the Earth, and why it orbits backwards.',
      'Position en direct de Triton, la plus grande lune de Neptune : sa distance à Neptune et à la Terre, et pourquoi elle tourne à l’envers.',
    ),
    intro: L(
      'Triton was discovered in October 1846 by William Lassell, only 17 days after Neptune itself. About 2,700 km across, it is by far the largest moon of Neptune, and the only large moon in the solar system with a retrograde orbit: it travels around Neptune in the opposite direction to the planet’s spin. A moon born from the disc of gas and dust around its planet would turn the same way as the planet, so Triton probably formed elsewhere, as a dwarf planet of the Kuiper belt, like Pluto, and was captured by Neptune. When Voyager 2 flew past in August 1989, it found a frozen surface of nitrogen ice, among the coldest ever measured, with dark plumes of gas and dust rising several kilometres high.',
      'Triton a été découverte en octobre 1846 par William Lassell, 17 jours seulement après Neptune. Avec environ 2 700 km de diamètre, c’est de loin la plus grande lune de Neptune, et la seule grande lune du système solaire sur une orbite rétrograde : elle tourne autour de Neptune dans le sens inverse de la rotation de la planète. Une lune née du disque de gaz et de poussière entourant sa planète tournerait dans le même sens qu’elle ; Triton s’est donc sans doute formée ailleurs, comme une planète naine de la ceinture de Kuiper, à l’image de Pluton, puis a été capturée par Neptune. Lors du survol de Voyager 2 en août 1989, elle a montré une surface gelée de glace d’azote, parmi les plus froides jamais mesurées, d’où s’élevaient des panaches sombres de gaz et de poussière hauts de plusieurs kilomètres.',
    ),
    faq: [
      {
        q: L('What will happen to Triton?', 'Que va devenir Triton ?'),
        a: L(
          'Because it orbits backwards, the tides it raises on Neptune slowly pull it inward. In billions of years it should come so close that Neptune’s gravity tears it apart, perhaps into a ring.',
          'Comme elle tourne à l’envers, les marées qu’elle soulève sur Neptune la rapprochent lentement. Dans des milliards d’années, elle devrait arriver si près que la gravité de Neptune la disloquera, peut-être en un anneau.',
        ),
      },
      {
        q: L('Can I see Triton with a telescope?', 'Peut-on voir Triton au télescope ?'),
        a: L(
          'Yes, with a fairly large amateur telescope, as a faint dot close to Neptune that circles it in a few days.',
          'Oui, avec un assez gros télescope d’amateur, comme un faible point tout près de Neptune qui en fait le tour en quelques jours.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'moon:triton', follow: true, hideMissions: true },
    related: ['neptune', 'voyager-2', 'pluto'],
  },
  {
    id: 'nereid',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'moon:nereid',
    slug: L('where-is-nereid', 'ou-est-nereide'),
    question: L('Where is Nereid now?', 'Où est Néréide ?'),
    lead: L(
      'Nereid, a moon of Neptune, follows one of the most stretched orbits of any moon and takes almost a year to go around the planet; its live position is computed below.',
      'Néréide, une lune de Neptune, suit l’une des orbites les plus étirées de toutes les lunes et met presque un an à faire le tour de la planète ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live position of Nereid, moon of Neptune: its distance from Neptune and from the Earth on one of the most stretched orbits of any moon.',
      'Position en direct de Néréide, lune de Neptune : sa distance à Neptune et à la Terre sur l’une des orbites les plus étirées de toutes les lunes.',
    ),
    intro: L(
      'Nereid was discovered in 1949 by Gerard Kuiper, the second moon of Neptune to be found, about a century after Triton. It is about 340 km across. What makes it special is its orbit: a very stretched ellipse, with an eccentricity of about 0.75, the number astronomers use to say how far an orbit is from a circle (0 for a circle, close to 1 for a very long ellipse). At its closest Nereid passes about 1.4 million km from Neptune, at its farthest about 9.6 million km, nearly seven times farther, and one lap takes about 360 days. It may be an object captured by Neptune, or a former regular moon thrown onto this path when Triton was captured.',
      'Néréide a été découverte en 1949 par Gerard Kuiper ; c’est la deuxième lune de Neptune à avoir été trouvée, environ un siècle après Triton. Elle mesure environ 340 km. Ce qui la rend particulière, c’est son orbite : une ellipse très étirée, d’excentricité 0,75 environ, le nombre qu’utilisent les astronomes pour dire à quel point une orbite s’éloigne d’un cercle (0 pour un cercle, près de 1 pour une ellipse très allongée). Au plus près, Néréide passe à environ 1,4 million de km de Neptune, au plus loin à environ 9,6 millions de km, près de sept fois plus loin, et un tour lui prend environ 360 jours. C’est peut-être un objet capturé par Neptune, ou une ancienne lune régulière projetée sur cette trajectoire lors de la capture de Triton.',
    ),
    faq: [
      {
        q: L('Did Voyager 2 photograph Nereid?', 'Voyager 2 a-t-elle photographié Néréide ?'),
        a: L(
          'Only from far away, in 1989: Nereid was then millions of kilometres from the probe, so its images show little more than a small grey blob.',
          'Seulement de très loin, en 1989 : Néréide était alors à des millions de kilomètres de la sonde, si bien que ses images ne montrent guère plus qu’une petite tache grise.',
        ),
      },
      {
        q: L(
          'Why does Nereid’s speed change so much?',
          'Pourquoi la vitesse de Néréide varie-t-elle autant ?',
        ),
        a: L(
          'On a stretched orbit, a moon speeds up as it falls towards its planet and slows down as it climbs away: Nereid is several times faster near Neptune than at the far end of its orbit, as the live speed shows over the months.',
          'Sur une orbite étirée, une lune accélère en tombant vers sa planète et ralentit en s’en éloignant : Néréide va plusieurs fois plus vite près de Neptune qu’au bout de son orbite, comme le montre la vitesse en direct au fil des mois.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'moon:nereid', follow: true, hideMissions: true },
    related: ['neptune', 'triton', 'voyager-2'],
  },
  // ------------------------------------------------------------------ Pluto
  {
    id: 'charon',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'moon:charon',
    slug: L('where-is-charon', 'ou-est-charon'),
    question: L('Where is Charon now?', 'Où est Charon ?'),
    lead: L(
      'Charon, the largest moon of Pluto and half its size, goes around it in about six days and nine hours; its live position is computed below.',
      'Charon, la plus grande lune de Pluton et la moitié de sa taille, en fait le tour en six jours et neuf heures environ ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live position of Charon, Pluto’s largest moon: its distance from Pluto and from the Earth, and why the two always face each other.',
      'Position en direct de Charon, la plus grande lune de Pluton : sa distance à Pluton et à la Terre, et pourquoi elles se font toujours face.',
    ),
    intro: L(
      'Charon was discovered in 1978 by James Christy, who noticed a bump on photographs of Pluto that moved around it. About 1,210 km across, it is half the size of Pluto, so large compared with its planet that the pair is often called a double dwarf planet. Tides have locked them both: Charon always shows the same face to Pluto, as our Moon does to the Earth, and Pluto also turns once in exactly the time Charon takes to go around it. From one side of Pluto, Charon hangs motionless in the sky; from the other side, it is never seen. The two circle a common point that lies in space between them, outside Pluto, and the 3D view shows them dancing around it.',
      'Charon a été découverte en 1978 par James Christy, qui avait remarqué sur des photographies de Pluton une bosse qui tournait autour d’elle. Avec environ 1 210 km de diamètre, elle fait la moitié de la taille de Pluton, si grande par rapport à sa planète que le couple est souvent appelé une planète naine double. Les marées les ont bloquées toutes les deux : Charon montre toujours la même face à Pluton, comme notre Lune à la Terre, et Pluton tourne aussi sur elle-même exactement dans le temps que met Charon à en faire le tour. D’un côté de Pluton, Charon reste immobile dans le ciel ; de l’autre, on ne la voit jamais. Les deux tournent autour d’un point commun situé dans l’espace entre elles, hors de Pluton, et la vue 3D les montre danser autour.',
    ),
    faq: [
      {
        q: L('Why is Charon’s pole red?', 'Pourquoi le pôle de Charon est-il rouge ?'),
        a: L(
          'New Horizons found a reddish cap at its north pole in 2015. Scientists think gas escaping from Pluto freezes on Charon’s cold pole, where sunlight slowly turns it into reddish compounds.',
          'New Horizons a découvert en 2015 une calotte rougeâtre à son pôle Nord. Les chercheurs pensent que du gaz échappé de Pluton gèle sur ce pôle très froid, où la lumière du Soleil le transforme lentement en composés rougeâtres.',
        ),
      },
      {
        q: L('Where does the name Charon come from?', 'D’où vient le nom de Charon ?'),
        a: L(
          'In Greek myth, Charon is the ferryman who carries souls across the river to the underworld ruled by Pluto.',
          'Dans la mythologie grecque, Charon est le passeur qui fait traverser le fleuve aux âmes vers les Enfers, le royaume de Pluton.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'moon:charon', follow: true, hideMissions: true },
    related: ['pluto', 'new-horizons', 'nix'],
  },
  {
    id: 'nix',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'moon:nix',
    slug: L('where-is-nix', 'ou-est-nix'),
    question: L('Where is Nix now?', 'Où est Nix ?'),
    lead: L(
      'Nix, one of the four small moons of Pluto, circles Pluto and Charon together in about 25 days; its live position is computed below.',
      'Nix, l’une des quatre petites lunes de Pluton, tourne autour du couple Pluton–Charon en 25 jours environ ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live position of Nix, small moon of Pluto: its distance from Pluto and from the Earth, and why it tumbles as it goes round.',
      'Position en direct de Nix, petite lune de Pluton : sa distance à Pluton et à la Terre, et pourquoi elle culbute en tournant.',
    ),
    intro: L(
      'Nix was discovered in 2005 with the Hubble Space Telescope, together with Hydra, while astronomers searched around Pluto ahead of the New Horizons flyby. It is a small, elongated block of ice a few tens of kilometres long. Nix does not really circle Pluto alone: it goes around Pluto and Charon together, which orbit each other like two dancers. Seen from Nix, the pull of that pair keeps changing as they turn, and this uneven tugging makes the elongated moon tumble chaotically, with no regular day: its spin axis and speed shift in ways that cannot be predicted far ahead. New Horizons photographed Nix in July 2015 and found a bright icy surface with a reddish patch around a crater.',
      'Nix a été découverte en 2005 avec le télescope spatial Hubble, en même temps qu’Hydre, quand les astronomes fouillaient les environs de Pluton avant le survol de New Horizons. C’est un petit bloc de glace allongé, long de quelques dizaines de kilomètres. Nix ne tourne pas vraiment autour de Pluton seule : elle fait le tour du couple Pluton–Charon, qui tournent l’un autour de l’autre comme deux danseurs. Vue de Nix, l’attraction de ce couple change sans cesse au fil de leur ronde, et ces tiraillements irréguliers font culbuter de façon chaotique cette lune allongée, sans journée régulière : l’axe et la vitesse de sa rotation varient d’une façon imprévisible à long terme. New Horizons a photographié Nix en juillet 2015 et y a vu une surface de glace claire avec une tache rougeâtre autour d’un cratère.',
    ),
    faq: [
      {
        q: L('Why is it called Nix?', 'Pourquoi s’appelle-t-elle Nix ?'),
        a: L(
          'Nyx is the Greek goddess of night, mother of Charon; the spelling Nix avoids a clash with an asteroid already named Nyx. Its N, with the H of Hydra, also honours New Horizons.',
          'Nyx est la déesse grecque de la nuit, mère de Charon ; l’orthographe Nix évite la confusion avec un astéroïde déjà nommé Nyx. Son N, avec le H d’Hydre, rend aussi hommage à New Horizons.',
        ),
      },
      {
        q: L('How many moons does Pluto have?', 'Combien de lunes Pluton a-t-elle ?'),
        a: L(
          'Five: Charon, the large one, and four small ones, Styx, Nix, Kerberos and Hydra, in order of distance.',
          'Cinq : Charon, la grande, et quatre petites, Styx, Nix, Kerbéros et Hydre, par ordre de distance.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'moon:nix', follow: true, hideMissions: true },
    related: ['pluto', 'new-horizons', 'charon'],
  },
  {
    id: 'hydra',
    theme: 'moons',
    kind: 'planetMoon',
    target: 'moon:hydra',
    slug: L('where-is-hydra', 'ou-est-hydre'),
    question: L('Where is Hydra now?', 'Où est Hydre ?'),
    lead: L(
      'Hydra, the outermost of Pluto’s five moons, circles Pluto and Charon together in about 38 days; its live position is computed below.',
      'Hydre, la plus lointaine des cinq lunes de Pluton, tourne autour du couple Pluton–Charon en 38 jours environ ; sa position en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live position of Hydra, Pluto’s outermost moon: its distance from Pluto and from the Earth, and the rhythm it shares with Charon.',
      'Position en direct d’Hydre, la lune la plus lointaine de Pluton : sa distance à Pluton et à la Terre, et le rythme qu’elle partage avec Charon.',
    ),
    intro: L(
      'Hydra was discovered in 2005 with the Hubble Space Telescope, together with Nix. It is a small, elongated moon a few tens of kilometres long, named after the many-headed serpent of Greek myth, a fitting companion for Pluto, god of the underworld. Its surface, photographed by New Horizons in July 2015, is very bright, a sign of fairly clean water ice. Hydra takes about 38.2 days to go around, almost exactly six times Charon’s 6.39 days, while Nix takes nearly four times as long as Charon. Astronomers call such simple ratios between orbital periods resonances: the bodies keep meeting at the same points of their orbits, so their small tugs add up. Pluto’s small moons sit close to these ratios, a clue to how they formed.',
      'Hydre a été découverte en 2005 avec le télescope spatial Hubble, en même temps que Nix. C’est une petite lune allongée, longue de quelques dizaines de kilomètres, qui porte le nom du serpent à plusieurs têtes de la mythologie grecque, compagnon tout trouvé de Pluton, dieu des Enfers. Sa surface, photographiée par New Horizons en juillet 2015, est très claire, signe d’une glace d’eau assez pure. Hydre met environ 38,2 jours pour faire un tour, presque exactement six fois les 6,39 jours de Charon, tandis que Nix met près de quatre fois plus que Charon. Les astronomes appellent résonances ces rapports simples entre périodes orbitales : les corps se retrouvent toujours aux mêmes points de leurs orbites, si bien que leurs petites attractions s’additionnent. Les petites lunes de Pluton sont proches de ces rapports, un indice sur leur formation.',
    ),
    faq: [
      {
        q: L('Where do Pluto’s small moons come from?', 'D’où viennent les petites lunes de Pluton ?'),
        a: L(
          'Most likely from the debris of the giant collision thought to have formed Charon: fragments that gathered into small moons around the pair.',
          'Très probablement des débris de la collision géante qui aurait formé Charon : des fragments qui se sont rassemblés en petites lunes autour du couple.',
        ),
      },
      {
        q: L('Does Hydra spin like our Moon?', 'Hydre tourne-t-elle sur elle-même comme notre Lune ?'),
        a: L(
          'No: unlike our Moon, which always shows us the same face, Hydra spins quickly and tumbles, pulled in turn by Pluto and Charon.',
          'Non : contrairement à notre Lune, qui nous montre toujours la même face, Hydre tourne vite et culbute, tirée tour à tour par Pluton et Charon.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'moon:hydra', follow: true, hideMissions: true },
    related: ['pluto', 'new-horizons', 'nix'],
  },
];
