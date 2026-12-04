"""Builds the free Excel shift-schedule templates in assets/ (one per language).

Run once after changing it:  python3 -m venv /tmp/v && /tmp/v/bin/pip install openpyxl
                             /tmp/v/bin/python tools/make-template.py
The files are committed; the site build only copies them.
"""
from datetime import time
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import CellIsRule

SITE = "https://shifty-website.pages.dev"
ROWS = 20  # employees
T = {
    "en": dict(sheet="Schedule", title="Weekly shift schedule", week="Week of:", name="Employee",
               days=["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], hours="Hours", shifts="Shifts",
               shift="Shift", start="Start", end="End", names=["Morning", "Evening", "Night"], per="People per shift",
               how="How to use: type names in column A, then pick a shift in each day's cell. Change shift names and times on the right; hours update by themselves.",
               ad="Outgrowing Excel? Rosterzo blocks double bookings, takes requests by link and counts monthly hours. Free for 7 days:", path="/en/"),
    "nl": dict(sheet="Rooster", title="Wekelijks dienstrooster", week="Week van:", name="Medewerker",
               days=["Ma", "Di", "Wo", "Do", "Vr", "Za", "Zo"], hours="Uren", shifts="Diensten",
               shift="Dienst", start="Begin", end="Einde", names=["Ochtend", "Avond", "Nacht"], per="Mensen per dienst",
               how="Zo werkt het: typ namen in kolom A en kies daarna per dag een dienst. Pas rechts de namen en tijden van de diensten aan; de uren tellen vanzelf mee.",
               ad="Wordt Excel te klein? Rosterzo houdt dubbele boekingen tegen, ontvangt aanvragen via een link en telt de maanduren. 7 dagen gratis:", path="/nl/"),
    "ar": dict(sheet="الجدول", title="جدول الشفتات الأسبوعي", week="أسبوع:", name="الموظف",
               days=["الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت", "الأحد"], hours="الساعات", shifts="الشفتات",
               shift="الشفت", start="البداية", end="النهاية", names=["الصباح", "المساء", "الليل"], per="عدد الأشخاص في كل شفت",
               how="طريقة الاستخدام: اكتب الأسماء في العمود A، ثم اختر الشفت في خانة كل يوم. غيّر أسماء الشفتات ومواعيدها من الجدول الجانبي، وتُحسب الساعات تلقائيًا.",
               ad="هل ضاق بك Excel؟ Rosterzo يمنع الحجز المزدوج، ويستقبل الطلبات عبر رابط، ويحسب ساعات الشهر. مجانًا 7 أيام:", path="/"),
}
TIMES = [(time(7), time(15)), (time(15), time(23)), (time(23), time(7))]
FILLS = ["FFF4D6", "DCEBFF", "E8E0FF"]
BLUE, thin = "1F4FD8", Side(style="thin", color="C9D2E3")
box = Border(left=thin, right=thin, top=thin, bottom=thin)
head = dict(font=Font(bold=True, color="FFFFFF"), fill=PatternFill("solid", fgColor=BLUE), alignment=Alignment(horizontal="center", vertical="center"))

def style(c, **kw):
    for k, v in kw.items():
        setattr(c, k, v)
    c.border = box

for lang, t in T.items():
    wb = Workbook()
    ws = wb.active
    ws.title = t["sheet"]
    ws.sheet_view.rightToLeft = lang == "ar"
    ws.sheet_view.showGridLines = False
    ws["A1"] = t["title"]; ws["A1"].font = Font(bold=True, size=16, color=BLUE)
    ws["A2"] = t["week"]; ws["A2"].font = Font(bold=True)
    ws["B2"].border = Border(bottom=thin)
    first, last = 5, 4 + ROWS
    # shifts table: K..N from row 4
    for i, h in enumerate([t["shift"], t["start"], t["end"], t["hours"]]):
        style(ws.cell(4, 11 + i, h), **head)
    ws.cell(3, 11, t["shifts"]).font = Font(bold=True, size=12)
    for i, (nm, (a, b)) in enumerate(zip(t["names"], TIMES)):
        r = 5 + i
        style(ws.cell(r, 11, nm), fill=PatternFill("solid", fgColor=FILLS[i]), font=Font(bold=True))
        for col, v in ((12, a), (13, b)):
            style(ws.cell(r, col, v), number_format="hh:mm", alignment=Alignment(horizontal="center"))
        style(ws.cell(r, 14, f"=ROUND(MOD(M{r}-L{r},1)*24+IF(M{r}=L{r},24,0),2)"), alignment=Alignment(horizontal="center"))
    # grid
    for i, h in enumerate([t["name"], *t["days"], t["hours"]]):
        style(ws.cell(4, 1 + i, h), **head)
    dv = DataValidation(type="list", formula1="=$K$5:$K$7", allow_blank=True)
    ws.add_data_validation(dv)
    for r in range(first, last + 1):
        style(ws.cell(r, 1), font=Font(bold=True))
        for c in range(2, 9):
            style(ws.cell(r, c), alignment=Alignment(horizontal="center"))
            dv.add(ws.cell(r, c))
        style(ws.cell(r, 9, "=" + "+".join(f"COUNTIF(B{r}:H{r},$K${5+i})*$N${5+i}" for i in range(3))),
              font=Font(bold=True), alignment=Alignment(horizontal="center"))
    for i in range(3):  # colour a cell by its shift
        ws.conditional_formatting.add(f"B{first}:H{last}", CellIsRule(operator="equal", formula=[f"$K${5+i}"], fill=PatternFill("solid", bgColor=FILLS[i], fgColor=FILLS[i])))
    # people per shift per day
    base = last + 2
    ws.cell(base, 1, t["per"]).font = Font(bold=True, size=12)
    for i in range(3):
        r = base + 1 + i
        style(ws.cell(r, 1, f"=$K${5+i}"), fill=PatternFill("solid", fgColor=FILLS[i]), font=Font(bold=True))
        for c in range(2, 9):
            L = ws.cell(4, c).column_letter
            style(ws.cell(r, c, f"=COUNTIF({L}${first}:{L}${last},$K${5+i})"), alignment=Alignment(horizontal="center"))
    style(ws.cell(base + 4, 8, t["hours"]), font=Font(bold=True), alignment=Alignment(horizontal="center"))
    style(ws.cell(base + 4, 9, f"=SUM(I{first}:I{last})"), font=Font(bold=True), alignment=Alignment(horizontal="center"))
    # notes
    note = base + 6
    ws.cell(note, 1, t["how"]).alignment = Alignment(wrap_text=True, vertical="top")
    ws.merge_cells(start_row=note, start_column=1, end_row=note, end_column=9); ws.row_dimensions[note].height = 48
    ws.cell(note + 1, 1, t["ad"]).alignment = Alignment(wrap_text=True, vertical="top")
    ws.merge_cells(start_row=note + 1, start_column=1, end_row=note + 1, end_column=9); ws.row_dimensions[note + 1].height = 34
    link = ws.cell(note + 2, 1, SITE + t["path"]); link.hyperlink = SITE + t["path"]; link.font = Font(color=BLUE, underline="single", bold=True)
    ws.column_dimensions["A"].width = 24
    for c in "BCDEFGH":
        ws.column_dimensions[c].width = 12
    ws.column_dimensions["I"].width = 10; ws.column_dimensions["J"].width = 3
    for c in "KLMN":
        ws.column_dimensions[c].width = 12
    ws.freeze_panes = "B5"
    ws.page_setup.orientation = "landscape"; ws.page_setup.fitToWidth = 1; ws.sheet_properties.pageSetUpPr.fitToPage = True
    wb.save(f"assets/rosterzo-shift-schedule-{lang}.xlsx")
    print("wrote", lang)
