/** Guide pages of the retired spacecraft that still travel around the Sun on a predicted NASA/JPL trajectory. */
import type { Topic } from './topics';

const L = (en: string, fr: string): { en: string; fr: string } => ({ en, fr });

export const RETIRED_TOPICS: readonly Topic[] = [
  {
    id: 'pioneer-10',
    theme: 'deep',
    kind: 'spacecraft',
    target: 'pioneer-10',
    slug: L('where-is-pioneer-10', 'ou-est-pioneer-10'),
    question: L('Where is Pioneer 10 now?', 'Où est Pioneer 10 ?'),
    lead: L(
      'Pioneer 10, the first probe to fly past Jupiter, has been silent since 2003 but keeps coasting out of the solar system; its live distance is computed below.',
      'Pioneer 10, la première sonde à avoir survolé Jupiter, est muette depuis 2003 mais continue de filer hors du système solaire ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Pioneer 10 from the Earth and the Sun, the first probe to fly past Jupiter, now silent and leaving the solar system.',
      'Distance en direct de Pioneer 10 à la Terre et au Soleil, première sonde à survoler Jupiter, aujourd’hui muette et qui quitte le système solaire.',
    ),
    intro: L(
      'Pioneer 10, launched by NASA on 3 March 1972, opened the way to the outer planets. It was the first spacecraft to cross the asteroid belt and, in December 1973, the first to fly past Jupiter, sending back the first close-up pictures of the giant planet. Jupiter’s gravity then gave it enough speed to escape the Sun’s pull for good: it is on a path that never comes back, heading towards the star Aldebaran, which it would pass in about two million years. Its nuclear power source weakened year after year, and its last faint signal reached the Earth on 23 January 2003. Nobody can track it any more, so the position shown comes from NASA/JPL’s predicted trajectory: a calculation, not a measurement.',
      'Pioneer 10, lancée par la NASA le 3 mars 1972, a ouvert la route des planètes lointaines. Elle a été la première sonde à traverser la ceinture d’astéroïdes puis, en décembre 1973, la première à survoler Jupiter, dont elle a envoyé les premières images rapprochées. La gravité de Jupiter lui a ensuite donné assez de vitesse pour échapper définitivement à l’attraction du Soleil : elle suit une trajectoire sans retour, en direction de l’étoile Aldebaran, qu’elle croiserait dans environ deux millions d’années. Sa source d’énergie nucléaire a faibli d’année en année, et son dernier signal, très faible, a atteint la Terre le 23 janvier 2003. Plus personne ne peut la suivre : la position affichée vient de la trajectoire prédite par la NASA/JPL, un calcul et non une mesure.',
    ),
    faq: [
      {
        q: L('Is Pioneer 10 still working?', 'Pioneer 10 fonctionne-t-elle encore ?'),
        a: L(
          'No: its last signal arrived on 23 January 2003, when its power source had become too weak to run the radio, and a final attempt to contact it in March 2006 failed.',
          'Non : son dernier signal est arrivé le 23 janvier 2003, quand sa source d’énergie était devenue trop faible pour alimenter la radio, et une dernière tentative de contact, en mars 2006, a échoué.',
        ),
      },
      {
        q: L('What is the Pioneer plaque?', 'Qu’est-ce que la plaque de Pioneer ?'),
        a: L(
          'A metal plaque fixed to the probe, engraved with drawings of a man and a woman and a map showing where the Sun is, in case anyone ever finds it.',
          'Une plaque de métal fixée à la sonde, gravée de dessins d’un homme et d’une femme et d’une carte indiquant où se trouve le Soleil, au cas où quelqu’un la trouverait un jour.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'pioneer-10', follow: true, hideMissions: true },
    related: ['pioneer-11', 'voyager-1', 'new-horizons'],
  },
  {
    id: 'pioneer-11',
    theme: 'deep',
    kind: 'spacecraft',
    target: 'pioneer-11',
    slug: L('where-is-pioneer-11', 'ou-est-pioneer-11'),
    question: L('Where is Pioneer 11 now?', 'Où est Pioneer 11 ?'),
    lead: L(
      'Pioneer 11, the first probe to fly past Saturn, has been silent since 1995 and drifts towards the constellation Aquila; its live distance is computed below.',
      'Pioneer 11, la première sonde à avoir survolé Saturne, est muette depuis 1995 et dérive vers la constellation de l’Aigle ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of Pioneer 11 from the Earth and the Sun, the first probe to fly past Saturn, silent since 1995.',
      'Distance en direct de Pioneer 11 à la Terre et au Soleil, première sonde à survoler Saturne, muette depuis 1995.',
    ),
    intro: L(
      'Pioneer 11, launched on 6 April 1973, followed its twin Pioneer 10 to Jupiter. Flying past the giant planet in December 1974, it took the first pictures of Jupiter’s polar regions, and it used Jupiter’s gravity like a slingshot. When a probe passes close to a moving planet, the planet’s pull bends its path and changes its speed, without burning any fuel: this is called a gravity assist. It sent Pioneer 11 across the solar system to Saturn, which it reached in September 1979, the first spacecraft ever to do so; it discovered the planet’s F ring. Its power source faded, and the last data arrived on 24 November 1995. The position shown comes from NASA/JPL’s predicted trajectory.',
      'Pioneer 11, lancée le 6 avril 1973, a suivi sa jumelle Pioneer 10 jusqu’à Jupiter. En survolant la planète géante en décembre 1974, elle a pris les premières images de ses régions polaires et s’est servie de sa gravité comme d’une fronde. Quand une sonde passe près d’une planète en mouvement, l’attraction de celle-ci courbe sa trajectoire et change sa vitesse, sans brûler de carburant : c’est l’assistance gravitationnelle. Elle a envoyé Pioneer 11 à travers le système solaire jusqu’à Saturne, atteinte en septembre 1979, une première ; la sonde y a découvert l’anneau F. Sa source d’énergie s’est affaiblie, et les dernières données sont arrivées le 24 novembre 1995. La position affichée vient de la trajectoire prédite par la NASA/JPL.',
    ),
    faq: [
      {
        q: L('What is a gravity assist?', 'Qu’est-ce qu’une assistance gravitationnelle ?'),
        a: L(
          'A close pass by a planet that bends a probe’s path and changes its speed for free, borrowing a tiny bit of the planet’s motion around the Sun.',
          'Un passage près d’une planète qui courbe la trajectoire d’une sonde et change sa vitesse gratuitement, en empruntant un tout petit peu du mouvement de la planète autour du Soleil.',
        ),
      },
      {
        q: L('Is Pioneer 11 still working?', 'Pioneer 11 fonctionne-t-elle encore ?'),
        a: L(
          'No: routine operations ended on 30 September 1995, when its fading power could no longer run the instruments, and contact was lost after 24 November 1995.',
          'Non : les opérations courantes ont pris fin le 30 septembre 1995, son énergie déclinante ne pouvant plus faire fonctionner les instruments, et le contact a été perdu après le 24 novembre 1995.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'pioneer-11', follow: true, hideMissions: true },
    related: ['pioneer-10', 'voyager-2', 'planets'],
  },
  {
    id: 'ulysses',
    theme: 'deep',
    kind: 'spacecraft',
    target: 'ulysses',
    slug: L('where-is-ulysses', 'ou-est-ulysse'),
    question: L('Where is the Ulysses probe now?', 'Où est la sonde Ulysse ?'),
    lead: L(
      'Ulysses, the first probe to fly over the Sun’s poles, was switched off in 2009 and still circles the Sun on a steeply tilted orbit; its live distance is computed below.',
      'Ulysse, la première sonde à avoir survolé les pôles du Soleil, a été éteinte en 2009 et tourne toujours autour du Soleil sur une orbite très inclinée ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of the Ulysses probe from the Earth and the Sun, the first to fly over the Sun’s poles, switched off in 2009.',
      'Distance en direct de la sonde Ulysse à la Terre et au Soleil, la première à survoler les pôles du Soleil, éteinte en 2009.',
    ),
    intro: L(
      'Ulysses, a joint ESA and NASA probe launched on 6 October 1990, studied the Sun from a place no spacecraft had reached: above its poles. The Earth and the planets all go round the Sun in nearly the same flat plane, and leaving that plane takes far more energy than a rocket can give. So Ulysses first flew to Jupiter, whose gravity, in 1992, tilted its orbit steeply. From then on it passed over the Sun’s south and north poles in turn, measuring the solar wind and the Sun’s magnetic field at every latitude. It found that the wind blows faster above the poles. Its nuclear power was running out, and it was switched off on 30 June 2009, after 18.6 years in space. The position shown is NASA/JPL’s predicted trajectory.',
      'Ulysse, une sonde commune de l’ESA et de la NASA lancée le 6 octobre 1990, a étudié le Soleil depuis un endroit qu’aucun engin n’avait atteint : au-dessus de ses pôles. La Terre et les planètes tournent toutes autour du Soleil à peu près dans le même plan, et en sortir demande bien plus d’énergie qu’une fusée ne peut en fournir. Ulysse est donc d’abord allée vers Jupiter, dont la gravité, en 1992, a fortement incliné son orbite. Elle est ensuite passée tour à tour au-dessus des pôles sud et nord du Soleil, mesurant le vent solaire et le champ magnétique solaire à toutes les latitudes. Elle a montré que le vent souffle plus vite au-dessus des pôles. Sa source d’énergie nucléaire s’épuisant, elle a été éteinte le 30 juin 2009, après 18,6 ans dans l’espace. La position affichée vient de la trajectoire prédite par la NASA/JPL.',
    ),
    faq: [
      {
        q: L(
          'Why did Ulysses go to Jupiter to study the Sun?',
          'Pourquoi Ulysse est-elle allée vers Jupiter pour étudier le Soleil ?',
        ),
        a: L(
          'No rocket could lift it out of the plane of the planets; Jupiter’s gravity did it for free, tilting its orbit so that it could pass over the Sun’s poles.',
          'Aucune fusée ne pouvait la faire sortir du plan des planètes ; la gravité de Jupiter l’a fait gratuitement, en inclinant son orbite pour qu’elle passe au-dessus des pôles du Soleil.',
        ),
      },
      {
        q: L('Is Ulysses still working?', 'Ulysse fonctionne-t-elle encore ?'),
        a: L(
          'No: it was switched off on 30 June 2009, well beyond its planned lifetime. It keeps circling the Sun over its poles, like an artificial comet.',
          'Non : elle a été éteinte le 30 juin 2009, bien au-delà de sa durée de vie prévue. Elle continue de tourner autour du Soleil en passant au-dessus de ses pôles, comme une comète artificielle.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'ulysses', follow: true, hideMissions: true },
    related: ['sun', 'solar-orbiter', 'parker'],
  },
  {
    id: 'spitzer',
    theme: 'deep',
    kind: 'spacecraft',
    target: 'spitzer',
    slug: L('where-is-spitzer-telescope', 'ou-est-le-telescope-spitzer'),
    question: L('Where is the Spitzer Space Telescope now?', 'Où est le télescope spatial Spitzer ?'),
    lead: L(
      'NASA’s Spitzer infrared telescope, retired in 2020, drifts around the Sun behind the Earth; its live distance is computed below.',
      'Le télescope infrarouge Spitzer de la NASA, retiré en 2020, dérive autour du Soleil derrière la Terre ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of NASA’s retired Spitzer Space Telescope from the Earth and the Sun, on its Earth-trailing orbit, and what it discovered.',
      'Distance en direct du télescope spatial Spitzer de la NASA, retiré, à la Terre et au Soleil, sur son orbite derrière la Terre, et ses découvertes.',
    ),
    intro: L(
      'The Spitzer Space Telescope, launched on 25 August 2003, observed the Universe in infrared light, which reveals cool objects such as the dust clouds where stars are born. Instead of circling the Earth, it was placed in orbit around the Sun, on a path that takes slightly longer than a year. Each year it falls a little further behind the Earth: this is called an Earth-trailing orbit. Far from our planet’s heat, the telescope could stay cold. Spitzer was the first telescope to capture light coming directly from planets around other stars, found a huge faint ring around Saturn and helped reveal the seven Earth-sized planets of TRAPPIST-1. Its mission ended on 30 January 2020; the position shown is NASA/JPL’s predicted trajectory.',
      'Le télescope spatial Spitzer, lancé le 25 août 2003, a observé l’Univers en lumière infrarouge, qui révèle des objets froids comme les nuages de poussière où naissent les étoiles. Au lieu de tourner autour de la Terre, il a été placé en orbite autour du Soleil, sur une trajectoire parcourue en un peu plus d’un an. Chaque année, il prend un peu plus de retard sur la Terre : on parle d’orbite de traîne. Loin de la chaleur de notre planète, le télescope restait froid. Spitzer a été le premier télescope à capter la lumière venant directement de planètes d’autres étoiles ; il a découvert un immense anneau peu lumineux autour de Saturne et aidé à révéler les sept planètes de la taille de la Terre de TRAPPIST-1. Sa mission a pris fin le 30 janvier 2020 ; la position affichée vient de la trajectoire prédite par la NASA/JPL.',
    ),
    faq: [
      {
        q: L(
          'Why did Spitzer orbit the Sun and not the Earth?',
          'Pourquoi Spitzer tournait-il autour du Soleil et non de la Terre ?',
        ),
        a: L(
          'Far from the Earth, which glows in infrared, the telescope stayed colder and could see faint infrared light; it simply trailed behind our planet around the Sun.',
          'Loin de la Terre, qui rayonne en infrarouge, le télescope restait plus froid et pouvait voir de faibles lueurs infrarouges ; il suivait simplement notre planète autour du Soleil, en traînant derrière elle.',
        ),
      },
      {
        q: L('Is Spitzer still working?', 'Spitzer fonctionne-t-il encore ?'),
        a: L(
          'No: on 30 January 2020 engineers put it in safe mode, ending all science after more than 16 years. It keeps drifting around the Sun.',
          'Non : le 30 janvier 2020, les ingénieurs l’ont placé en mode sans échec, mettant fin aux observations après plus de 16 ans. Il continue de dériver autour du Soleil.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'spitzer', follow: true, hideMissions: true },
    related: ['kepler', 'jwst', 'hubble'],
  },
  {
    id: 'kepler',
    theme: 'deep',
    kind: 'spacecraft',
    target: 'kepler',
    slug: L('where-is-kepler-telescope', 'ou-est-le-telescope-kepler'),
    question: L('Where is the Kepler space telescope now?', 'Où est le télescope spatial Kepler ?'),
    lead: L(
      'NASA’s Kepler planet-hunting telescope, retired in 2018 when its fuel ran out, drifts around the Sun behind the Earth; its live distance is computed below.',
      'Le télescope Kepler de la NASA, chasseur de planètes retiré en 2018 faute de carburant, dérive autour du Soleil derrière la Terre ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of NASA’s retired Kepler space telescope from the Earth and the Sun, and how it found thousands of exoplanets.',
      'Distance en direct du télescope spatial Kepler de la NASA, retiré, à la Terre et au Soleil, et comment il a trouvé des milliers d’exoplanètes.',
    ),
    intro: L(
      'The Kepler space telescope, launched on 7 March 2009, was built to find out how common planets like the Earth are around other stars. It stared at more than 150,000 stars at once, waiting for tiny dips in their brightness. When a planet passes in front of its star, it blocks a little of its light, and the dip repeats every time the planet goes round: this is the transit method. From the depth of the dip and the time between two dips, astronomers work out the planet’s size and its year. With its second mission, K2, Kepler found more than 2,600 confirmed exoplanets. It ran out of fuel and was retired on 30 October 2018; the position shown is NASA/JPL’s predicted trajectory around the Sun.',
      'Le télescope spatial Kepler, lancé le 7 mars 2009, devait mesurer à quel point les planètes semblables à la Terre sont courantes autour des autres étoiles. Il a observé plus de 150 000 étoiles à la fois, en guettant d’infimes baisses de leur éclat. Quand une planète passe devant son étoile, elle en masque un peu de lumière, et la baisse se répète à chaque tour de la planète : c’est la méthode des transits. De la profondeur de la baisse et du temps entre deux baisses, les astronomes déduisent la taille de la planète et la durée de son année. Avec sa deuxième mission, K2, Kepler a découvert plus de 2 600 exoplanètes confirmées. À court de carburant, il a été retiré le 30 octobre 2018 ; la position affichée vient de la trajectoire prédite par la NASA/JPL autour du Soleil.',
    ),
    faq: [
      {
        q: L('Why is the telescope called Kepler?', 'Pourquoi le télescope s’appelle-t-il Kepler ?'),
        a: L(
          'After Johannes Kepler, the 17th-century astronomer who found the laws describing how planets move around the Sun.',
          'D’après Johannes Kepler, l’astronome du XVIIe siècle qui a trouvé les lois décrivant le mouvement des planètes autour du Soleil.',
        ),
      },
      {
        q: L('Is Kepler still working?', 'Kepler fonctionne-t-il encore ?'),
        a: L(
          'No: once its fuel was gone, its final commands, sent on 15 November 2018, switched off its transmitters. It drifts in a safe orbit around the Sun, trailing behind the Earth.',
          'Non : une fois son carburant épuisé, ses dernières commandes, envoyées le 15 novembre 2018, ont éteint ses émetteurs. Il dérive sur une orbite sûre autour du Soleil, derrière la Terre.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'kepler', follow: true, hideMissions: true },
    related: ['spitzer', 'jwst', 'gaia'],
  },
  {
    id: 'planck',
    theme: 'deep',
    kind: 'spacecraft',
    target: 'planck',
    slug: L('where-is-planck-satellite', 'ou-est-le-satellite-planck'),
    question: L('Where is the Planck satellite now?', 'Où est le satellite Planck ?'),
    lead: L(
      'ESA’s Planck, which mapped the oldest light in the Universe, was switched off in 2013 and circles the Sun on a parking orbit; its live distance is computed below.',
      'Planck, le satellite de l’ESA qui a cartographié la plus ancienne lumière de l’Univers, a été éteint en 2013 et tourne autour du Soleil sur une orbite de garage ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of ESA’s retired Planck satellite from the Earth and the Sun, and its map of the oldest light in the Universe.',
      'Distance en direct du satellite Planck de l’ESA, éteint, à la Terre et au Soleil, et sa carte de la plus ancienne lumière de l’Univers.',
    ),
    intro: L(
      'Planck, a European Space Agency satellite, was launched on 14 May 2009 on the same rocket as the Herschel telescope. From the Sun–Earth L2 point, 1.5 million km from the Earth, it mapped the cosmic microwave background: the oldest light in the Universe, released about 380,000 years after the Big Bang and still filling the whole sky. Its detectors, cooled to a tenth of a degree above absolute zero, measured tiny temperature differences in that glow. They are the seeds of the galaxies, and Planck’s map gave the most precise measurement of the age of the Universe and of its share of normal matter, dark matter and dark energy. In 2013 it was moved to a parking orbit around the Sun and switched off on 23 October. The position shown is NASA/JPL’s predicted trajectory.',
      'Planck, satellite de l’Agence spatiale européenne, a été lancé le 14 mai 2009 par la même fusée que le télescope Herschel. Depuis le point L2 Soleil–Terre, à 1,5 million de km de la Terre, il a cartographié le fond diffus cosmologique : la plus ancienne lumière de l’Univers, libérée environ 380 000 ans après le Big Bang et qui emplit tout le ciel. Ses détecteurs, refroidis à un dixième de degré au-dessus du zéro absolu, ont mesuré d’infimes écarts de température dans cette lueur. Ce sont les germes des galaxies, et la carte de Planck a donné la mesure la plus précise de l’âge de l’Univers et de sa part de matière ordinaire, de matière noire et d’énergie sombre. En 2013, il a été placé sur une orbite de garage autour du Soleil, puis éteint le 23 octobre. La position affichée vient de la trajectoire prédite par la NASA/JPL.',
    ),
    faq: [
      {
        q: L('What is the cosmic microwave background?', 'Qu’est-ce que le fond diffus cosmologique ?'),
        a: L(
          'Light emitted when the young Universe became transparent, about 380,000 years after the Big Bang; stretched by the expansion of the Universe, it now reaches us as faint microwaves from every direction.',
          'La lumière émise quand l’Univers jeune est devenu transparent, environ 380 000 ans après le Big Bang ; étirée par l’expansion de l’Univers, elle nous parvient aujourd’hui sous forme de faibles micro-ondes venues de toutes les directions.',
        ),
      },
      {
        q: L('Is Planck still working?', 'Planck fonctionne-t-il encore ?'),
        a: L(
          'No: after leaving the L2 point in August 2013 and using up its remaining fuel, it received its last command on 23 October 2013, which switched off its transmitter.',
          'Non : après avoir quitté le point L2 en août 2013 et épuisé son carburant restant, il a reçu sa dernière commande le 23 octobre 2013, qui a éteint son émetteur.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'planck', follow: true, hideMissions: true },
    related: ['herschel', 'euclid', 'jwst'],
  },
  {
    id: 'herschel',
    theme: 'deep',
    kind: 'spacecraft',
    target: 'herschel',
    slug: L('where-is-herschel-telescope', 'ou-est-le-telescope-herschel'),
    question: L('Where is the Herschel Space Observatory now?', 'Où est l’observatoire spatial Herschel ?'),
    lead: L(
      'ESA’s Herschel infrared observatory, switched off in 2013 when its coolant ran out, circles the Sun on a parking orbit; its live distance is computed below.',
      'L’observatoire infrarouge Herschel de l’ESA, éteint en 2013 après l’épuisement de son liquide de refroidissement, tourne autour du Soleil sur une orbite de garage ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of ESA’s retired Herschel Space Observatory from the Earth and the Sun, and what its infrared eye revealed.',
      'Distance en direct de l’observatoire spatial Herschel de l’ESA, éteint, à la Terre et au Soleil, et ce que son œil infrarouge a révélé.',
    ),
    intro: L(
      'The Herschel Space Observatory, launched on 14 May 2009 with the Planck satellite, was the largest infrared telescope sent to space before JWST, with a mirror 3.5 m across. Infrared light is heat, so a telescope that looks for the faint warmth of cold dust must itself be colder still. Herschel’s instruments sat in a tank of liquid helium that kept them a few degrees above absolute zero, and the helium slowly boiled away. Working from the Sun–Earth L2 point, it revealed long filaments of gas and dust where stars are born and traced water from interstellar clouds to comets. When the helium ran out on 29 April 2013, science stopped; it was moved to an orbit around the Sun and switched off on 17 June 2013. The position shown is NASA/JPL’s predicted trajectory.',
      'L’observatoire spatial Herschel, lancé le 14 mai 2009 avec le satellite Planck, a été le plus grand télescope infrarouge envoyé dans l’espace avant JWST, avec un miroir de 3,5 m. La lumière infrarouge, c’est de la chaleur : un télescope qui cherche la faible tiédeur de la poussière froide doit donc être encore plus froid qu’elle. Les instruments de Herschel baignaient dans un réservoir d’hélium liquide qui les gardait à quelques degrés au-dessus du zéro absolu, et cet hélium s’évaporait lentement. Depuis le point L2 Soleil–Terre, il a révélé de longs filaments de gaz et de poussière où naissent les étoiles et suivi l’eau des nuages interstellaires jusqu’aux comètes. À l’épuisement de l’hélium, le 29 avril 2013, les observations ont cessé ; il a été placé sur une orbite autour du Soleil puis éteint le 17 juin 2013. La position affichée vient de la trajectoire prédite par la NASA/JPL.',
    ),
    faq: [
      {
        q: L('Why did Herschel need liquid helium?', 'Pourquoi Herschel avait-il besoin d’hélium liquide ?'),
        a: L(
          'To keep its detectors colder than the faint, cold objects it observed; otherwise their own heat would have drowned the infrared light from space.',
          'Pour garder ses détecteurs plus froids que les objets froids et peu lumineux qu’il observait ; sinon leur propre chaleur aurait noyé la lumière infrarouge venue de l’espace.',
        ),
      },
      {
        q: L('Why is it called Herschel?', 'Pourquoi s’appelle-t-il Herschel ?'),
        a: L(
          'After William Herschel, the astronomer who discovered infrared light in 1800 and, earlier, the planet Uranus.',
          'D’après William Herschel, l’astronome qui a découvert la lumière infrarouge en 1800 et, avant cela, la planète Uranus.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'herschel', follow: true, hideMissions: true },
    related: ['planck', 'jwst', 'spitzer'],
  },
  {
    id: 'gaia',
    theme: 'deep',
    kind: 'spacecraft',
    target: 'gaia',
    slug: L('where-is-gaia-spacecraft', 'ou-est-le-satellite-gaia'),
    question: L('Where is the Gaia spacecraft now?', 'Où est le satellite Gaia ?'),
    lead: L(
      'ESA’s Gaia, which mapped nearly two billion stars of the Milky Way, was retired in 2025 on an orbit around the Sun far from the Earth; its live distance is computed below.',
      'Gaia, le satellite de l’ESA qui a cartographié près de deux milliards d’étoiles de la Voie lactée, a été retiré en 2025 sur une orbite autour du Soleil, loin de la Terre ; sa distance en direct est calculée ci-dessous.',
    ),
    description: L(
      'Live distance of ESA’s retired Gaia spacecraft from the Earth and the Sun, and how it measured the distances of the stars.',
      'Distance en direct du satellite Gaia de l’ESA, retiré, à la Terre et au Soleil, et comment il a mesuré la distance des étoiles.',
    ),
    intro: L(
      'Gaia, a European Space Agency spacecraft launched on 19 December 2013, worked from the Sun–Earth L2 point to build the most precise three-dimensional map of our galaxy. To find how far a star is, it used parallax: as Gaia travels around the Sun with the Earth, nearby stars seem to shift very slightly against the far background, and the smaller the shift, the farther the star. By measuring again and again the positions, motions, brightness and colours of nearly two billion stars, it showed how the Milky Way formed and changed. Its job done, Gaia was moved to an orbit around the Sun that keeps it more than 10 million km from the Earth for at least a century, then switched off on 27 March 2025. The position shown is NASA/JPL’s predicted trajectory.',
      'Gaia, satellite de l’Agence spatiale européenne lancé le 19 décembre 2013, a travaillé depuis le point L2 Soleil–Terre pour dresser la carte en trois dimensions la plus précise de notre galaxie. Pour trouver la distance d’une étoile, il utilisait la parallaxe : comme Gaia fait le tour du Soleil avec la Terre, les étoiles proches semblent se déplacer légèrement devant le fond lointain, et plus ce décalage est petit, plus l’étoile est loin. En mesurant maintes fois la position, le mouvement, l’éclat et la couleur de près de deux milliards d’étoiles, il a éclairé la formation et l’évolution de la Voie lactée. Gaia a ensuite été placé sur une orbite autour du Soleil qui le tient à plus de 10 millions de km de la Terre pendant au moins un siècle, puis éteint le 27 mars 2025. La position affichée vient de la trajectoire prédite par la NASA/JPL.',
    ),
    faq: [
      {
        q: L('What is parallax?', 'Qu’est-ce que la parallaxe ?'),
        a: L(
          'The small apparent shift of a nearby object against a distant background when you look from two places, like your thumb jumping when you close one eye then the other.',
          'Le petit déplacement apparent d’un objet proche devant un fond lointain quand on le regarde de deux endroits, comme votre pouce qui saute quand vous fermez un œil puis l’autre.',
        ),
      },
      {
        q: L('Is Gaia still working?', 'Gaia fonctionne-t-il encore ?'),
        a: L(
          'No: it was switched off on 27 March 2025. Astronomers are still working on its data; its final catalogue is not expected before the end of 2030.',
          'Non : il a été éteint le 27 mars 2025. Les astronomes travaillent encore sur ses données ; son catalogue final n’est pas attendu avant fin 2030.',
        ),
      },
    ],
    view: { view: 'solar', sel: 'gaia', follow: true, hideMissions: true },
    related: ['euclid', 'jwst', 'planck'],
  },
];
