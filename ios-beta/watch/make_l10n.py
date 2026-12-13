"""Write shared/L10n.swift from strings.py: python3 ios-beta/watch/make_l10n.py

Run it after changing strings.py. ios-beta/test_watch_l10n.py fails while the Swift file is out of date."""
from pathlib import Path

HERE = Path(__file__).resolve().parent


def swift_str(s):
    return '"' + s.replace("\\", "\\\\").replace('"', '\\"') + '"'


def render():
    ns = {}
    exec((HERE / "strings.py").read_text(encoding="utf-8"), ns)
    langs, table = ns["LANGS"], ns["T"]
    out = [
        "// Made by ios-beta/watch/make_l10n.py from strings.py. Do not edit by hand.",
        "// The watch's words in the phone app's ten languages. The phone sends its language in the snapshot",
        "// (Snapshot.lang); before the first snapshot the watch uses its own.",
        "import Foundation",
        "",
        "enum L10n {",
        "    static let langs: [String] = [" + ", ".join(swift_str(l) for l in langs) + "]",
        "    /// English → the same phrase in each of `langs`, in that order.",
        "    static let table: [String: [String]] = [",
    ]
    for en, row in table.items():
        out.append("        " + swift_str(en) + ": [" + ", ".join(swift_str(x) for x in row) + "],")
    out += [
        "    ]",
        "",
        "    /// The language in use: the phone's (from the snapshot) or the watch's own.",
        "    static var lang: String = deviceLang()",
        "",
        "    static func deviceLang() -> String {",
        "        let code = (Locale.preferredLanguages.first ?? \"en\").prefix(2).lowercased()",
        "        return langs.contains(code) ? code : \"en\"",
        "    }",
        "",
        "    /// Use the phone's language when it sent one this watch knows.",
        "    static func use(_ code: String?) {",
        "        guard let code, code == \"en\" || langs.contains(code) else { return }",
        "        lang = code",
        "    }",
        "}",
        "",
        "/// The phrase in the language in use, with {0}, {1}… filled in.",
        "func tr(_ en: String, _ args: String...) -> String {",
        "    var s = en",
        "    if let i = L10n.langs.firstIndex(of: L10n.lang), let row = L10n.table[en], i < row.count { s = row[i] }",
        "    for (n, a) in args.enumerated() { s = s.replacingOccurrences(of: \"{\\(n)}\", with: a) }",
        "    return s",
        "}",
        "",
    ]
    return "\n".join(out)


if __name__ == "__main__":
    (HERE / "shared" / "L10n.swift").write_text(render(), encoding="utf-8")
    print("wrote shared/L10n.swift")
