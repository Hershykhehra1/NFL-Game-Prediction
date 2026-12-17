"""NFL Player Comparison API endpoints."""

from typing import Optional, Dict, List, Any
from fastapi import APIRouter, HTTPException, Query
from app.db import repositories

router = APIRouter()

POSITION_GROUPS: Dict[str, str] = {
    "QB": "QB",
    "WR": "WR",
    "RB": "RB", "FB": "RB",
    "TE": "TE",
    "OT": "OL", "OG": "OL", "C": "OL", "OL": "OL", "T": "OL", "G": "OL",
    "DE": "DL", "DT": "DL", "NT": "DL", "DL": "DL", "EDGE": "DL",
    "LB": "LB", "MLB": "LB", "OLB": "LB", "ILB": "LB",
    "CB": "DB", "S": "DB", "FS": "DB", "SS": "DB", "DB": "DB", "SAF": "DB",
    "K": "ST", "P": "ST",
}

POSITION_LABELS: Dict[str, str] = {
    "QB": "Quarterback",
    "WR": "Wide Receiver",
    "RB": "Running Back",
    "TE": "Tight End",
    "OL": "Offensive Lineman",
    "DL": "Defensive Lineman",
    "LB": "Linebacker",
    "DB": "Defensive Back",
    "ST": "Special Teams",
}

PRESETS: List[Dict[str, Any]] = [
    {"label": "Mahomes vs Jackson",     "group": "QB", "player1": "Patrick Mahomes",      "player2": "Lamar Jackson"},
    {"label": "Allen vs Burrow",        "group": "QB", "player1": "Josh Allen",           "player2": "Joe Burrow"},
    {"label": "Daniels vs Williams",    "group": "QB", "player1": "Jayden Daniels",       "player2": "Caleb Williams"},
    {"label": "Jefferson vs Chase",     "group": "WR", "player1": "Justin Jefferson",     "player2": "Ja'Marr Chase"},
    {"label": "Lamb vs St. Brown",      "group": "WR", "player1": "CeeDee Lamb",          "player2": "Amon-Ra St. Brown"},
    {"label": "Nacua vs Harrison Jr.",  "group": "WR", "player1": "Puka Nacua",           "player2": "Marvin Harrison Jr."},
    {"label": "Pickens vs JSN",         "group": "WR", "player1": "George Pickens",       "player2": "Jaxon Smith-Njigba"},
    {"label": "Henry vs Barkley",       "group": "RB", "player1": "Derrick Henry",        "player2": "Saquon Barkley"},
    {"label": "McCaffrey vs Robinson",  "group": "RB", "player1": "Christian McCaffrey",  "player2": "Bijan Robinson"},
    {"label": "Gibbs vs Walker",        "group": "RB", "player1": "Jahmyr Gibbs",         "player2": "Kenneth Walker III"},
    {"label": "Kelce vs Kittle",        "group": "TE", "player1": "Travis Kelce",         "player2": "George Kittle"},
    {"label": "LaPorta vs McBride",     "group": "TE", "player1": "Sam LaPorta",          "player2": "Trey McBride"},
    {"label": "Williams vs Sewell",     "group": "OL", "player1": "Trent Williams",       "player2": "Penei Sewell"},
    {"label": "Johnson vs Wirfs",       "group": "OL", "player1": "Lane Johnson",         "player2": "Tristan Wirfs"},
    {"label": "Garrett vs Watt",        "group": "DL", "player1": "Myles Garrett",        "player2": "T.J. Watt"},
    {"label": "Bosa vs Crosby",         "group": "DL", "player1": "Nick Bosa",            "player2": "Maxx Crosby"},
    {"label": "Parsons vs Hutchinson",  "group": "DL", "player1": "Micah Parsons",        "player2": "Aidan Hutchinson"},
    {"label": "Warner vs Smith",        "group": "LB", "player1": "Fred Warner",          "player2": "Roquan Smith"},
    {"label": "Wagner vs Brooks",       "group": "LB", "player1": "Bobby Wagner",         "player2": "Jordyn Brooks"},
    {"label": "Gardner vs Surtain II",  "group": "DB", "player1": "Sauce Gardner",        "player2": "Patrick Surtain II"},
    {"label": "Hamilton vs Winfield",   "group": "DB", "player1": "Kyle Hamilton",        "player2": "Antoine Winfield Jr."},
]


def get_position_group(pos: Optional[str]) -> str:
    if not pos:
        return "Unknown"
    return POSITION_GROUPS.get(pos.upper().strip(), "Unknown")


def get_position_label(pos: Optional[str]) -> str:
    grp = get_position_group(pos)
    return POSITION_LABELS.get(grp, pos or "Unknown")


def _safe(val, default=0):
    try:
        return val if val is not None else default
    except Exception:
        return default


def _aggregate_player_stats(rows: List[Dict]) -> Dict[str, Any]:
    """Sum all numeric stat columns across game rows and compute derived metrics."""
    totals: Dict[str, float] = {
        "games_played": 0,
        "completions": 0, "attempts": 0, "passing_yards": 0,
        "passing_tds": 0, "passing_interceptions": 0, "sacks_suffered": 0,
        "passing_epa": 0.0,
        "carries": 0, "rushing_yards": 0, "rushing_tds": 0,
        "rushing_fumbles_lost": 0, "rushing_epa": 0.0,
        "targets": 0, "receptions": 0, "receiving_yards": 0,
        "receiving_tds": 0, "receiving_fumbles_lost": 0,
        "receiving_epa": 0.0, "target_share": 0.0,
        "def_tackles_solo": 0, "def_tackles_with_assist": 0,
        "def_tackle_assists": 0, "def_tackles_for_loss": 0.0,
        "def_sacks": 0.0, "def_interceptions": 0, "def_fumbles_forced": 0,
        "def_fumbles": 0, "def_pass_defended": 0, "def_tds": 0,
        "fg_made": 0, "fg_att": 0, "fg_long": 0, "pat_made": 0, "pat_att": 0,
        "pt_att": 0, "pt_yards": 0, "pt_long": 0, "pt_inside_20": 0,
        "pt_net_yards": 0, "pt_touchback": 0,
        "punt_returns": 0, "punt_return_yards": 0,
        "kickoff_returns": 0, "kickoff_return_yards": 0, "special_teams_tds": 0,
        "_target_share_sum": 0.0, "_cpoe_sum": 0.0, "_cpoe_count": 0,
    }

    for r in rows:
        totals["games_played"] += 1
        for key in list(totals.keys()):
            if key.startswith("_"):
                continue
            val = _safe(r.get(key), 0)
            try:
                totals[key] += float(val)
            except Exception:
                pass

        cpoe = r.get("passing_cpoe")
        if cpoe is not None and cpoe != 0:
            totals["_cpoe_sum"] += float(cpoe)
            totals["_cpoe_count"] += 1

        ts = r.get("target_share")
        if ts is not None:
            totals["_target_share_sum"] += float(ts)

    gp = max(totals["games_played"], 1)
    derived: Dict[str, Any] = {}

    if totals["attempts"] > 0:
        derived["comp_pct"] = round(totals["completions"] / totals["attempts"] * 100, 1)
        derived["yards_per_att"] = round(totals["passing_yards"] / totals["attempts"], 1)
        a = min(max((totals["completions"] / totals["attempts"] - 0.3) / 0.2, 0), 2.375)
        b = min(max((totals["passing_yards"] / totals["attempts"] - 3) / 4, 0), 2.375)
        c = min(max(totals["passing_tds"] / totals["attempts"] / 0.05, 0), 2.375)
        d = min(max(2.375 - totals["passing_interceptions"] / totals["attempts"] / 0.04, 0), 2.375)
        derived["passer_rating"] = round((a + b + c + d) / 6 * 100, 1)
    else:
        derived["comp_pct"] = 0.0
        derived["yards_per_att"] = 0.0
        derived["passer_rating"] = 0.0

    derived["passing_epa_per_game"] = round(totals["passing_epa"] / gp, 2)
    derived["avg_cpoe"] = round(totals["_cpoe_sum"] / totals["_cpoe_count"], 2) if totals["_cpoe_count"] > 0 else 0.0

    derived["yards_per_carry"] = round(totals["rushing_yards"] / totals["carries"], 1) if totals["carries"] > 0 else 0.0
    derived["rushing_epa_per_game"] = round(totals["rushing_epa"] / gp, 2)

    derived["yards_per_reception"] = round(totals["receiving_yards"] / totals["receptions"], 1) if totals["receptions"] > 0 else 0.0
    derived["catch_pct"] = round(totals["receptions"] / totals["targets"] * 100, 1) if totals["targets"] > 0 else 0.0
    derived["receiving_epa_per_target"] = round(totals["receiving_epa"] / totals["targets"], 3) if totals["targets"] > 0 else 0.0
    derived["avg_target_share"] = round(totals["_target_share_sum"] / gp * 100, 1)
    derived["receiving_epa_per_game"] = round(totals["receiving_epa"] / gp, 2)
    derived["scrimmage_yards"] = int(totals["rushing_yards"] + totals["receiving_yards"])
    derived["total_touches"] = int(totals["carries"] + totals["receptions"])
    derived["scrimmage_yards_per_game"] = round(derived["scrimmage_yards"] / gp, 1)
    derived["total_tds"] = int(totals["rushing_tds"] + totals["receiving_tds"])

    derived["total_tackles"] = int(totals["def_tackles_solo"] + totals["def_tackle_assists"])
    derived["tackles_per_game"] = round(derived["total_tackles"] / gp, 1)
    derived["sacks_per_game"] = round(totals["def_sacks"] / gp, 2)
    derived["tfl_per_game"] = round(totals["def_tackles_for_loss"] / gp, 2)

    derived["fg_pct"] = round(totals["fg_made"] / totals["fg_att"] * 100, 1) if totals["fg_att"] > 0 else 0.0
    derived["xp_pct"] = round(totals["pat_made"] / totals["pat_att"] * 100, 1) if totals["pat_att"] > 0 else 0.0
    derived["kicking_points"] = int(totals["fg_made"] * 3 + totals["pat_made"])

    derived["gross_avg"] = round(totals["pt_yards"] / totals["pt_att"], 1) if totals["pt_att"] > 0 else 0.0
    derived["net_avg"] = round(totals["pt_net_yards"] / totals["pt_att"], 1) if totals["pt_att"] > 0 else 0.0

    totals.pop("_target_share_sum", None)
    totals.pop("_cpoe_sum", None)
    totals.pop("_cpoe_count", None)

    totals["def_sacks"] = round(totals["def_sacks"], 1)
    totals["def_tackles_for_loss"] = round(totals["def_tackles_for_loss"], 1)

    result = {}
    for k, v in totals.items():
        result[k] = int(v) if isinstance(v, float) and v == int(v) else v
    result.update(derived)
    return result


def _build_comparison_categories(pos_group: str, stats1: Dict, stats2: Dict) -> List[Dict]:
    def row(label, key, abbr, higher_is_better=True, fmt="int", description=""):
        v1 = stats1.get(key, 0) or 0
        v2 = stats2.get(key, 0) or 0
        if fmt in ("float1", "float2"):
            prec = 1 if fmt == "float1" else 2
            v1 = round(float(v1), prec)
            v2 = round(float(v2), prec)
        elif fmt == "pct":
            v1 = round(float(v1), 1)
            v2 = round(float(v2), 1)
        else:
            v1 = int(v1)
            v2 = int(v2)

        diff = round(float(v1) - float(v2), 2)
        total = abs(float(v1)) + abs(float(v2))
        pct1 = round(float(v1) / total * 100, 1) if total > 0 else 50.0
        pct2 = round(100 - pct1, 1)

        if higher_is_better:
            leader = "player1" if v1 > v2 else ("player2" if v2 > v1 else "tie")
        else:
            leader = "player1" if v1 < v2 else ("player2" if v2 < v1 else "tie")

        if leader != "tie" and diff != 0:
            if fmt in ("float1", "float2", "pct"):
                diff_str = f"+{abs(diff):.2f}" if fmt == "float2" else f"+{abs(diff):.1f}"
            else:
                diff_str = f"+{abs(int(diff))}"
        else:
            diff_str = "—"

        return {
            "label": label, "key": key, "abbr": abbr,
            "value1": v1, "value2": v2,
            "leader": leader, "diff": diff, "diff_str": diff_str,
            "higher_is_better": higher_is_better,
            "pct1": pct1, "pct2": pct2, "format": fmt, "description": description,
        }

    if pos_group == "QB":
        return [
            {"title": "Passing Volume", "icon": "Zap", "color": "#60a5fa", "rows": [
                row("Pass Attempts", "attempts", "ATT"),
                row("Completions", "completions", "CMP"),
                row("Passing Yards", "passing_yards", "YDS"),
                row("Passing TDs", "passing_tds", "TD"),
                row("Interceptions", "passing_interceptions", "INT", higher_is_better=False),
                row("Sacks Taken", "sacks_suffered", "SK", higher_is_better=False),
            ]},
            {"title": "Precision & Efficiency", "icon": "Target", "color": "#34d399", "rows": [
                row("Completion %", "comp_pct", "CMP%", fmt="pct"),
                row("Yards / Attempt", "yards_per_att", "Y/A", fmt="float1"),
                row("Passer Rating", "passer_rating", "RTG", fmt="float1"),
                row("Passing EPA", "passing_epa", "EPA", fmt="float1"),
                row("Avg CPOE", "avg_cpoe", "CPOE", fmt="float2"),
            ]},
            {"title": "Dual-Threat Rushing", "icon": "TrendingUp", "color": "#f59e0b", "rows": [
                row("Rush Carries", "carries", "CAR"),
                row("Rush Yards", "rushing_yards", "YDS"),
                row("Rush TDs", "rushing_tds", "TD"),
                row("Rushing EPA", "rushing_epa", "EPA", fmt="float1"),
            ]},
            {"title": "Availability", "icon": "Calendar", "color": "#a78bfa", "rows": [
                row("Games Played", "games_played", "GP"),
            ]},
        ]
    elif pos_group == "WR":
        return [
            {"title": "Target Volume", "icon": "Flame", "color": "#f59e0b", "rows": [
                row("Targets", "targets", "TGT"),
                row("Receptions", "receptions", "REC"),
                row("Receiving Yards", "receiving_yards", "YDS"),
                row("Receiving TDs", "receiving_tds", "TD"),
            ]},
            {"title": "Efficiency & Route Running", "icon": "TrendingUp", "color": "#34d399", "rows": [
                row("Catch %", "catch_pct", "CTH%", fmt="pct"),
                row("Yards Per Reception", "yards_per_reception", "YPR", fmt="float1"),
                row("Avg Target Share %", "avg_target_share", "TGT%", fmt="pct"),
                row("EPA Per Target", "receiving_epa_per_target", "EPA/T", fmt="float2"),
                row("Receiving EPA", "receiving_epa", "EPA", fmt="float1"),
            ]},
            {"title": "Ball Security & Volume", "icon": "BarChart2", "color": "#60a5fa", "rows": [
                row("Fumbles Lost", "receiving_fumbles_lost", "FL", higher_is_better=False),
                row("Games Played", "games_played", "GP"),
            ]},
        ]
    elif pos_group == "RB":
        return [
            {"title": "Ground Game", "icon": "TrendingUp", "color": "#f97316", "rows": [
                row("Carries", "carries", "CAR"),
                row("Rush Yards", "rushing_yards", "YDS"),
                row("Yards Per Carry", "yards_per_carry", "YPC", fmt="float1"),
                row("Rush TDs", "rushing_tds", "TD"),
                row("Rushing EPA", "rushing_epa", "EPA", fmt="float1"),
            ]},
            {"title": "Receiving Role", "icon": "Flame", "color": "#f59e0b", "rows": [
                row("Targets", "targets", "TGT"),
                row("Receptions", "receptions", "REC"),
                row("Receiving Yards", "receiving_yards", "YDS"),
                row("Receiving TDs", "receiving_tds", "TD"),
                row("Yards Per Catch", "yards_per_reception", "YPC", fmt="float1"),
            ]},
            {"title": "Total Workload", "icon": "BarChart2", "color": "#a78bfa", "rows": [
                row("Total Touches", "total_touches", "TCH"),
                row("Scrimmage Yards", "scrimmage_yards", "SCM"),
                row("Scrim Yds / Game", "scrimmage_yards_per_game", "S/G", fmt="float1"),
                row("Total TDs", "total_tds", "TD"),
                row("Fumbles Lost", "rushing_fumbles_lost", "FL", higher_is_better=False),
                row("Games Played", "games_played", "GP"),
            ]},
        ]
    elif pos_group == "TE":
        return [
            {"title": "Reception Volume", "icon": "Flame", "color": "#2dd4bf", "rows": [
                row("Targets", "targets", "TGT"),
                row("Receptions", "receptions", "REC"),
                row("Receiving Yards", "receiving_yards", "YDS"),
                row("Receiving TDs", "receiving_tds", "TD"),
            ]},
            {"title": "Efficiency", "icon": "TrendingUp", "color": "#34d399", "rows": [
                row("Catch %", "catch_pct", "CTH%", fmt="pct"),
                row("Yards Per Reception", "yards_per_reception", "YPR", fmt="float1"),
                row("Avg Target Share %", "avg_target_share", "TGT%", fmt="pct"),
                row("Receiving EPA", "receiving_epa", "EPA", fmt="float1"),
                row("EPA Per Target", "receiving_epa_per_target", "EPA/T", fmt="float2"),
            ]},
            {"title": "Availability", "icon": "Calendar", "color": "#a78bfa", "rows": [
                row("Games Played", "games_played", "GP"),
                row("Fumbles Lost", "receiving_fumbles_lost", "FL", higher_is_better=False),
            ]},
        ]
    elif pos_group == "OL":
        return [
            {"title": "Snap Participation", "icon": "Activity", "color": "#60a5fa", "rows": [
                row("Games Played", "games_played", "GP"),
                row("Offensive Snaps (est.)", "def_tackles_solo", "SNAP",
                    description="Estimated from available data"),
            ]},
            {"title": "Penalties", "icon": "AlertTriangle", "color": "#f87171", "rows": [
                row("Penalty Events", "def_tackle_assists", "PEN", higher_is_better=False,
                    description="Holding, false starts, etc."),
            ]},
        ]
    elif pos_group == "DL":
        return [
            {"title": "Pass Rush", "icon": "Zap", "color": "#f87171", "rows": [
                row("Sacks", "def_sacks", "SK", fmt="float1"),
                row("Tackles For Loss", "def_tackles_for_loss", "TFL", fmt="float1"),
                row("Sacks Per Game", "sacks_per_game", "SK/G", fmt="float2"),
                row("TFL Per Game", "tfl_per_game", "TFL/G", fmt="float2"),
            ]},
            {"title": "Run Defense & Turnovers", "icon": "Shield", "color": "#34d399", "rows": [
                row("Total Tackles", "total_tackles", "TOT"),
                row("Solo Tackles", "def_tackles_solo", "SOLO"),
                row("Forced Fumbles", "def_fumbles_forced", "FF"),
                row("Fumble Recoveries", "def_fumbles", "FR"),
                row("Defensive TDs", "def_tds", "TD"),
                row("Games Played", "games_played", "GP"),
            ]},
        ]
    elif pos_group == "LB":
        return [
            {"title": "Tackle Production", "icon": "Activity", "color": "#a78bfa", "rows": [
                row("Total Tackles", "total_tackles", "TOT"),
                row("Solo Tackles", "def_tackles_solo", "SOLO"),
                row("Assisted Tackles", "def_tackle_assists", "AST"),
                row("Tackles / Game", "tackles_per_game", "T/G", fmt="float1"),
            ]},
            {"title": "Disruption & Coverage", "icon": "Shield", "color": "#f87171", "rows": [
                row("Sacks", "def_sacks", "SK", fmt="float1"),
                row("Tackles For Loss", "def_tackles_for_loss", "TFL", fmt="float1"),
                row("Interceptions", "def_interceptions", "INT"),
                row("Passes Defended", "def_pass_defended", "PD"),
                row("Forced Fumbles", "def_fumbles_forced", "FF"),
                row("Defensive TDs", "def_tds", "TD"),
                row("Games Played", "games_played", "GP"),
            ]},
        ]
    elif pos_group == "DB":
        return [
            {"title": "Coverage & Ball Skills", "icon": "Shield", "color": "#2dd4bf", "rows": [
                row("Interceptions", "def_interceptions", "INT"),
                row("Passes Defended", "def_pass_defended", "PD"),
                row("Defensive TDs", "def_tds", "TD"),
                row("Forced Fumbles", "def_fumbles_forced", "FF"),
            ]},
            {"title": "Tackle Support", "icon": "Activity", "color": "#a78bfa", "rows": [
                row("Total Tackles", "total_tackles", "TOT"),
                row("Solo Tackles", "def_tackles_solo", "SOLO"),
                row("Assisted Tackles", "def_tackle_assists", "AST"),
                row("Tackles For Loss", "def_tackles_for_loss", "TFL", fmt="float1"),
                row("Games Played", "games_played", "GP"),
            ]},
        ]
    elif pos_group == "ST":
        return [
            {"title": "Kicking", "icon": "Target", "color": "#fbbf24", "rows": [
                row("FG Made", "fg_made", "FGM"),
                row("FG Attempted", "fg_att", "FGA"),
                row("FG %", "fg_pct", "FG%", fmt="pct"),
                row("Long FG", "fg_long", "LNG"),
                row("PAT Made", "pat_made", "XPM"),
                row("XP %", "xp_pct", "XP%", fmt="pct"),
                row("Total Points", "kicking_points", "PTS"),
            ]},
            {"title": "Punting", "icon": "Activity", "color": "#60a5fa", "rows": [
                row("Punts", "pt_att", "NO"),
                row("Gross Avg", "gross_avg", "AVG", fmt="float1"),
                row("Net Avg", "net_avg", "NET", fmt="float1"),
                row("Inside 20", "pt_inside_20", "I20"),
                row("Touchbacks", "pt_touchback", "TB", higher_is_better=False),
                row("Long Punt", "pt_long", "LNG"),
            ]},
            {"title": "Returns", "icon": "Zap", "color": "#34d399", "rows": [
                row("Punt Returns", "punt_returns", "PR"),
                row("Punt Return Yards", "punt_return_yards", "YDS"),
                row("KO Returns", "kickoff_returns", "KR"),
                row("KO Return Yards", "kickoff_return_yards", "YDS"),
                row("ST TDs", "special_teams_tds", "TD"),
            ]},
            {"title": "Availability", "icon": "Calendar", "color": "#a78bfa", "rows": [
                row("Games Played", "games_played", "GP"),
            ]},
        ]
    else:
        return [
            {"title": "Cross-Position Overview", "icon": "Zap", "color": "#34d399", "rows": [
                row("Total TDs", "total_tds", "TD"),
                row("Scrimmage Yards", "scrimmage_yards", "SCM"),
                row("Total Tackles", "total_tackles", "TOT"),
                row("Def Interceptions", "def_interceptions", "INT"),
                row("Games Played", "games_played", "GP"),
            ]},
        ]


def _build_game_logs(rows: List[Dict]) -> List[Dict]:
    logs = []
    for r in rows:
        logs.append({
            "game_id": r.get("game_id"),
            "week": r.get("week"),
            "season": r.get("season"),
            "team": r.get("team"),
            "passing_yards": _safe(r.get("passing_yards"), 0),
            "passing_tds": _safe(r.get("passing_tds"), 0),
            "passing_interceptions": _safe(r.get("passing_interceptions"), 0),
            "rushing_yards": _safe(r.get("rushing_yards"), 0),
            "rushing_tds": _safe(r.get("rushing_tds"), 0),
            "carries": _safe(r.get("carries"), 0),
            "targets": _safe(r.get("targets"), 0),
            "receptions": _safe(r.get("receptions"), 0),
            "receiving_yards": _safe(r.get("receiving_yards"), 0),
            "receiving_tds": _safe(r.get("receiving_tds"), 0),
            "def_tackles_solo": _safe(r.get("def_tackles_solo"), 0),
            "def_tackle_assists": _safe(r.get("def_tackle_assists"), 0),
            "def_sacks": round(float(_safe(r.get("def_sacks"), 0)), 1),
            "def_interceptions": _safe(r.get("def_interceptions"), 0),
            "def_pass_defended": _safe(r.get("def_pass_defended"), 0),
            "fg_made": _safe(r.get("fg_made"), 0),
            "fg_att": _safe(r.get("fg_att"), 0),
            "pat_made": _safe(r.get("pat_made"), 0),
        })
    logs.sort(key=lambda x: (x.get("season") or 0, x.get("week") or 0))
    return logs


@router.get("/players/search")
def search_players(
    q: str = Query(..., min_length=1),
    position: Optional[str] = Query(None),
    season: Optional[int] = Query(None),
    limit: int = Query(20, ge=1, le=50),
):
    """Typeahead autocomplete for any NFL player (starters & backups)."""
    results = repositories.search_players(q=q, position=position, season=season, limit=limit)
    return {"query": q, "total": len(results), "players": results}


@router.get("/players/compare")
def compare_players(
    player1: str = Query(...),
    player2: str = Query(...),
    season: Optional[str] = Query("2026"),
):
    """Side-by-side season comparison for two NFL players."""
    target_season = None if season == "all" else (int(season) if season else None)

    p1_rows = repositories.get_player_game_rows(player1, season=target_season)
    p2_rows = repositories.get_player_game_rows(player2, season=target_season)

    if not p1_rows and not p2_rows:
        raise HTTPException(status_code=404,
                            detail=f"No stats found for '{player1}' or '{player2}'.")

    p1_meta = repositories.get_player_meta(player1, p1_rows)
    p2_meta = repositories.get_player_meta(player2, p2_rows)

    p1_stats = _aggregate_player_stats(p1_rows) if p1_rows else {}
    p2_stats = _aggregate_player_stats(p2_rows) if p2_rows else {}

    pos1 = p1_meta.get("position") or ""
    pos2 = p2_meta.get("position") or ""
    grp1 = get_position_group(pos1)
    grp2 = get_position_group(pos2)

    if pos1.upper() == pos2.upper():
        compat_status, compat_msg = "match", f"Direct 1-to-1 {get_position_label(pos1)} Comparison"
    elif grp1 == grp2 and grp1 != "Unknown":
        compat_status, compat_msg = "group_match", f"Same Group: {get_position_label(pos1)} ({pos1} vs {pos2})"
    else:
        compat_status = "mismatch"
        compat_msg = f"Cross-Position: {get_position_label(pos1)} ({pos1}) vs {get_position_label(pos2)} ({pos2})"

    primary_group = grp1 if grp1 != "Unknown" else grp2
    categories = _build_comparison_categories(primary_group, p1_stats, p2_stats)

    return {
        "player1": {**p1_meta, "stats": p1_stats},
        "player2": {**p2_meta, "stats": p2_stats},
        "position_check": {
            "status": compat_status,
            "message": compat_msg,
            "pos1": pos1, "pos2": pos2,
            "group1": grp1, "group2": grp2,
        },
        "comparison_categories": categories,
        "game_logs": {
            "player1": _build_game_logs(p1_rows),
            "player2": _build_game_logs(p2_rows),
        },
        "season": season,
    }


@router.get("/players/presets")
def get_comparison_presets():
    """Curated marquee rivalry presets."""
    grouped: Dict[str, List] = {}
    for p in PRESETS:
        g = p["group"]
        if g not in grouped:
            grouped[g] = []
        grouped[g].append({**p, "group_label": POSITION_LABELS.get(g, g)})
    return {"presets": PRESETS, "grouped": grouped, "default": PRESETS[3]}  # Jefferson vs Chase
