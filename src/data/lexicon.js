// Keyword flagging for the "Why?" box. Each word stem maps to a moral foundation
// (Moral Foundations Theory). A token matches if it starts with the stem.
// This is a small starter list; the published Moral Foundations Dictionary
// has hundreds of words per foundation if you want to swap it in.

export const foundations = {
	care: {
		label: "Care / harm",
		color: "#e2725b",
		blurb: "You talked about hurting or protecting someone.",
		stems: ["hurt", "harm", "pain", "suffer", "kill", "die", "dead", "death", "protect", "safe", "care", "kind", "cruel", "sick", "health", "child", "kid", "baby", "save", "help"]
	},
	fairness: {
		label: "Fairness",
		color: "#d9a426",
		blurb: "You talked about what people deserve or are owed.",
		stems: ["fair", "unfair", "equal", "deserv", "cheat", "justic", "justif", "earn", "owe", "steal", "stole", "lie", "lying", "honest", "price", "cost", "money", "rich", "poor"]
	},
	loyalty: {
		label: "Loyalty",
		color: "#4f8a5b",
		blurb: "You talked about family, friends or betrayal.",
		stems: ["family", "loyal", "betray", "friend", "sister", "brother", "mom", "dad", "mother", "father", "partner", "wife", "husband", "together", "trust", "support"]
	},
	authority: {
		label: "Authority",
		color: "#3f6fb5",
		blurb: "You talked about rules, laws or respect.",
		stems: ["law", "illegal", "legal", "rule", "police", "crime", "boss", "job", "respect", "tradition", "duty", "obey", "consequen", "punish", "role", "responsib"]
	},
	sanctity: {
		label: "Sanctity",
		color: "#8a5aa8",
		blurb: "You talked about purity, disgust or something sacred.",
		stems: ["disgust", "gross", "pure", "sacred", "sinful", "god", "holy", "dirty", "offensive", "vile"]
	},
	liberty: {
		label: "Liberty",
		color: "#2a9d9f",
		blurb: "You talked about freedom or the right to choose.",
		stems: ["free", "choice", "choose", "control", "own", "independ", "consent", "allow", "change", "grow", "privacy", "personal"]
	}
};

/** Returns [{ key, label, color, blurb, words: [...] }] for each foundation found in text. */
export function flagKeywords(text = "") {
	const tokens = text.toLowerCase().match(/[a-z']+/g) || [];
	const found = [];
	for (const [key, f] of Object.entries(foundations)) {
		const words = [...new Set(tokens.filter((t) => f.stems.some((s) => t.startsWith(s))))];
		if (words.length) found.push({ key, ...f, words });
	}
	return found.sort((a, b) => b.words.length - a.words.length);
}
