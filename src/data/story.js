// ─────────────────────────────────────────────────────────────────────────────
// ALL THE CONTENT LIVES HERE. Edit this file to change scenarios, text,
// dropdowns/sliders and charts without touching any components.
//
// "TK" = text to come.
// Scenario i (0-based) is opened by clicking region-(i+1) on the map.
// ─────────────────────────────────────────────────────────────────────────────

// "verdict": each map area fills with the color of your answer on the blue (lenient) to red (harsh) scale.
// "area": each map area always fills with its own `color` below.
export const COLOR_BY = "verdict";

export const intro = {
	title: "Red, Blue, and Millennia Gray",
	dek: "Every gray area on this map is a moral dilemma. Find one, make the call, explain yourself.",
	edition: "Five dilemmas. You’re the judge, and you’re being judged.",
	finished:
		"Placeholder: one or two sentences on what the full picture means, and how readers like you compare. TK."
};

export const scenarios = [
	{
		id: "medicine",
		// Areas that must be done before this one unlocks (by id). [] = open from the start.
		requires: [],
		question: "How do people define what is ‘morally gray’?",
		title: "The medicine",
		// Each area fills with its own ink color. Each answer gets its own print
		// texture (solid, dots, lines, crosshatch), in the order of `options`.
		color: "#e4002b",
		// Tabloid cover lines for the scenario screen: a starburst kicker and a big headline.
		kicker: "Shock!",
		headline: "Desperate parent’s midnight pharmacy raid",
		// Put image files in /static/illustrations/ and set e.g. "illustrations/medicine.png".
		// null shows a placeholder box.
		illustration: null,
		prompt:
			"A parent can’t afford the medicine their sick child needs. The pharmacist won’t lower the price. Late one night, the parent breaks in and takes it.",
		// Each answer's `lean`: -1 = let it slide (blue), 0 = right in the gray, 1 = throw the book (red).
		// Its map area fills with that color.
		options: [
			{
				id: "a", lean: -1,
				label: "That’s justified",
				blurb: "You sided with breaking the rule. Placeholder: what share of people in the data made the same call, and who they were. TK."
			},
			{
				id: "b", lean: 0,
				label: "Wrong, but I understand it",
				blurb: "You called it wrong but forgivable, the textbook gray area. Placeholder: how many people in the data landed here too. TK."
			},
			{
				id: "c", lean: 1,
				label: "That’s still wrong",
				blurb: "You held the line on the law. Placeholder: what share of people in the data made the same call, and who they were. TK."
			}
		],
		// Bias variables: dropdowns ("select") and sliders ("range").
		controls: [
			{ id: "who", type: "select", label: "Who took the medicine", options: ["A mother", "A father"] },
			{ id: "race", type: "select", label: "Their race or ethnicity", options: ["Not stated", "White", "Black", "Hispanic", "Asian"] },
			{ id: "income", type: "range", label: "Household income", min: 20, max: 200, step: 10, value: 50, format: (v) => `$${v}k` }
		],
		charts: [
			{
				id: "justified-by-group",
				type: "bars",
				reacts: true,
				title: "Share who say stealing the medicine is justified",
				categories: ["Liberal", "Moderate", "Conservative", "Under 30", "Over 60"],
				unit: "%",
				source: "Placeholder. Real data: Moral Foundations / Heinz dilemma survey results"
			},
			{
				id: "trends-morally-gray",
				type: "line",
				reacts: false,
				title: "Search interest in ‘morally gray’",
				categories: ["2008", "2010", "2012", "2014", "2016", "2018", "2020", "2022", "2024", "2026"],
				unit: "",
				source: "Placeholder. Real data: Google Trends, US"
			}
		]
	},
	{
		id: "antihero",
		requires: ["medicine"],
		question: "What are examples of morally gray characters in media?",
		title: "The antihero",
		color: "#0057d9",
		kicker: "TV’s bad boy",
		headline: "Why can’t we stop rooting for him?",
		illustration: null,
		prompt:
			"A TV show’s main character is a teacher who starts selling drugs to pay for cancer treatment. Five seasons later, people have died because of him. Do you still root for him?",
		options: [
			{ id: "a", lean: -1, label: "Yes, all the way", blurb: "You stuck with him to the end. Placeholder: how audience ratings held up for shows like this. TK." },
			{ id: "b", lean: -0.35, label: "Yes, but I feel bad about it", blurb: "You kept watching with a guilty conscience. Placeholder: TK." },
			{ id: "c", lean: 0.35, label: "I did, until a point", blurb: "You turned on him partway through. Placeholder: where audiences in the data turned on similar characters. TK." },
			{ id: "d", lean: 1, label: "Never rooted for him", blurb: "You never bought it. Placeholder: TK." }
		],
		controls: [
			{ id: "gender", type: "select", label: "Character’s gender", options: ["Man", "Woman"] },
			{ id: "age", type: "range", label: "Character’s age", min: 18, max: 80, step: 1, value: 50, format: (v) => `${v}` }
		],
		charts: [
			{
				id: "antiheroes-per-decade",
				type: "bars",
				reacts: false,
				title: "Antihero shows and films per decade",
				categories: ["1970s", "1980s", "1990s", "2000s", "2010s", "2020s"],
				unit: "",
				source: "Placeholder. Real data: TV Tropes ‘Anti-Hero’ index + IMDb datasets"
			},
			{
				id: "approval-by-character",
				type: "bars",
				reacts: true,
				title: "Average audience rating for antihero shows",
				categories: ["Drama", "Crime", "Comedy", "Sci-fi", "Animated"],
				unit: "/100",
				source: "Placeholder. Real data: IMDb ratings joined to TV Tropes"
			}
		]
	},
	{
		id: "wedding",
		requires: ["medicine"],
		question: "What actions or behaviors typically carry more moral weight?",
		title: "The wedding",
		color: "#ff2d95",
		kicker: "Wedding war!",
		headline: "Sister bans boyfriend, so sibling skips the big day",
		illustration: null,
		prompt:
			"Your sister is getting married but won’t let you bring your partner of three years, because she doesn’t like them. You skip the wedding.",
		options: [
			{ id: "a", lean: -1, label: "You’re not wrong", blurb: "You sided with the poster. On r/AmItheAsshole that’s ‘NTA’. Placeholder: how often wedding posts get this verdict. TK." },
			{ id: "b", lean: 1, label: "You’re wrong", blurb: "You sided with the sister (‘YTA’). Placeholder: how often wedding posts get this verdict. TK." },
			{ id: "c", lean: 0.5, label: "Everyone’s wrong here", blurb: "Your verdict was ‘ESH’: everyone sucks here. Placeholder: TK." },
			{ id: "d", lean: -0.5, label: "No one’s wrong here", blurb: "Your verdict was ‘NAH’: no one is in the wrong. Placeholder: TK." }
		],
		controls: [
			{ id: "poster", type: "select", label: "Who posted the story", options: ["A woman", "A man"] },
			{ id: "age", type: "range", label: "Poster’s age", min: 16, max: 70, step: 1, value: 30, format: (v) => `${v}` }
		],
		charts: [
			{
				id: "verdict-by-topic",
				type: "bars",
				reacts: true,
				title: "Share of r/AmItheAsshole verdicts that say ‘you’re wrong’",
				categories: ["Weddings", "Money", "Roommates", "Parents", "Partners", "Work"],
				unit: "%",
				source: "Placeholder. Real data: Scruples dataset (Allen Institute for AI)"
			}
		]
	},
	{
		id: "weekend",
		requires: ["antihero", "wedding"],
		question: "Which groups of people are typically judged more harshly in public opinion?",
		title: "The weekend away",
		color: "#ffc400",
		kicker: "Parent shamed?",
		headline: "Jets off for the weekend and leaves the kids behind!",
		illustration: null,
		prompt:
			"A parent leaves their two young kids with the grandparents for a long weekend so they can go on a trip with friends.",
		options: [
			{ id: "a", lean: -1, label: "Totally fine", blurb: "You said the trip was fine. Placeholder: whether people judged mothers and fathers differently in the data. TK." },
			{ id: "b", lean: 0, label: "Fine, but not too often", blurb: "You said it’s okay once in a while. Placeholder: TK." },
			{ id: "c", lean: 1, label: "Kind of selfish", blurb: "You called it selfish. Placeholder: whether people judged mothers and fathers differently in the data. TK." }
		],
		controls: [
			{ id: "parent", type: "select", label: "Who went on the trip", options: ["A mother", "A father"] },
			{ id: "politics", type: "select", label: "People judging", options: ["Everyone", "Liberals", "Conservatives"] },
			{ id: "days", type: "range", label: "Days away", min: 1, max: 14, step: 1, value: 3, format: (v) => `${v} days` }
		],
		charts: [
			{
				id: "selfish-share",
				type: "bars",
				reacts: true,
				title: "Share who call the parent selfish",
				categories: ["Women judging", "Men judging", "Parents", "Non-parents"],
				unit: "%",
				source: "Placeholder. Real data: Scruples anecdotes + Pew Research on parenting"
			},
			{
				id: "iat-gender-career",
				type: "bars",
				reacts: false,
				title: "Implicit gender–career association (IAT)",
				categories: ["Strong", "Moderate", "Slight", "None", "Reverse"],
				unit: "%",
				source: "Placeholder. Real data: Project Implicit (Harvard)"
			}
		]
	},
	{
		id: "posts",
		requires: ["weekend"],
		question: "Are political and cultural events tied to what is considered ethical or acceptable?",
		title: "The old posts",
		color: "#8b2fc9",
		kicker: "Cancelled?",
		headline: "Star’s old posts resurface. Should they be fired?",
		illustration: null,
		prompt:
			"A celebrity’s offensive posts from twelve years ago resurface. They apologize. Should they lose their job over it?",
		options: [
			{ id: "a", lean: 1, label: "Yes, there are consequences", blurb: "You said they should go. Placeholder: how that view has shifted over time. TK." },
			{ id: "b", lean: 0, label: "Depends what they do next", blurb: "You said it depends on what they do now. Placeholder: TK." },
			{ id: "c", lean: -1, label: "No, people change", blurb: "You said they should stay. Placeholder: how that view has shifted over time. TK." }
		],
		controls: [
			{ id: "gender", type: "select", label: "Celebrity’s gender", options: ["Woman", "Man"] },
			{ id: "race", type: "select", label: "Celebrity’s race or ethnicity", options: ["Not stated", "White", "Black", "Hispanic", "Asian"] },
			{ id: "years", type: "range", label: "Years since the posts", min: 1, max: 20, step: 1, value: 12, format: (v) => `${v} years` }
		],
		charts: [
			{
				id: "should-be-fired",
				type: "bars",
				reacts: true,
				title: "Share who say they should lose their job",
				categories: ["18–29", "30–49", "50–64", "65+"],
				unit: "%",
				source: "Placeholder. Real data: Pew Research Center on ‘cancel culture’"
			},
			{
				id: "gallup-acceptable",
				type: "line",
				reacts: false,
				title: "Share of Americans who say a behavior is ‘morally acceptable’",
				categories: ["2002", "2006", "2010", "2014", "2018", "2022", "2026"],
				unit: "%",
				source: "Placeholder. Real data: Gallup Values and Beliefs survey"
			}
		]
	}
];

export const sources = [
	{ name: "Gallup, Values and Beliefs survey", use: "Moral acceptability trends" },
	{ name: "Moral Foundations Theory / MFQ data (moralfoundations.org)", use: "Foundation scores by group" },
	{ name: "Moral Foundations Dictionary", use: "Keyword list for flagging answers" },
	{ name: "TV Tropes, ‘Anti-Hero’ index", use: "List of gray characters" },
	{ name: "IMDb non-commercial datasets", use: "Release years, ratings" },
	{ name: "Reddit r/AmItheAsshole datasets", use: "Real dilemmas and verdicts" },
	{ name: "Scruples dataset (Allen Institute for AI)", use: "Anecdotes with crowd judgments" },
	{ name: "Project Implicit (Harvard)", use: "Implicit association test data" },
	{ name: "Pew Research Center", use: "Attitudes on cancel culture, gender roles" },
	{ name: "General Social Survey (GSS)", use: "Long-run attitude trends" },
	{ name: "Google Trends", use: "Search interest over time" },
	{ name: "MIT Moral Machine experiment (Awad et al., 2018)", use: "Global trolley-problem responses" }
];
