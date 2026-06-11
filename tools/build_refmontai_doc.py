from __future__ import annotations

import textwrap
from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_LINE_SPACING, WD_TAB_ALIGNMENT, WD_TAB_LEADER
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Inches, Pt, RGBColor

try:
    from PIL import Image, ImageDraw, ImageFont
except Exception:  # pragma: no cover - fallback only if Pillow is unavailable
    Image = None
    ImageDraw = None
    ImageFont = None


ROOT = Path(r"C:\Users\bocan\Documents\PROIECTE\RefMontAI")
OUT = Path(r"C:\Users\bocan\Desktop\Documentatie RefMontAI - concluzie cu diacritice.docx")
BUILD = ROOT / "doc_build"
FIG_DIR = BUILD / "figure_placeholders"


def set_cell_shading(cell, fill: str) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def set_cell_border(cell, color: str = "8B8B8B", size: str = "10") -> None:
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    borders = tc_pr.first_child_found_in("w:tcBorders")
    if borders is None:
        borders = OxmlElement("w:tcBorders")
        tc_pr.append(borders)
    for edge in ("top", "left", "bottom", "right"):
        tag = "w:{}".format(edge)
        element = borders.find(qn(tag))
        if element is None:
            element = OxmlElement(tag)
            borders.append(element)
        element.set(qn("w:val"), "single")
        element.set(qn("w:sz"), size)
        element.set(qn("w:space"), "0")
        element.set(qn("w:color"), color)


def add_page_number(paragraph) -> None:
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = paragraph.add_run()
    fld_char_1 = OxmlElement("w:fldChar")
    fld_char_1.set(qn("w:fldCharType"), "begin")
    instr_text = OxmlElement("w:instrText")
    instr_text.set(qn("xml:space"), "preserve")
    instr_text.text = "PAGE"
    fld_char_2 = OxmlElement("w:fldChar")
    fld_char_2.set(qn("w:fldCharType"), "end")
    run._r.append(fld_char_1)
    run._r.append(instr_text)
    run._r.append(fld_char_2)


def configure_styles(doc: Document) -> None:
    styles = doc.styles

    normal = styles["Normal"]
    normal.font.name = "Times New Roman"
    normal._element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
    normal.font.size = Pt(12)
    normal.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    normal.paragraph_format.line_spacing_rule = WD_LINE_SPACING.ONE_POINT_FIVE
    normal.paragraph_format.space_after = Pt(0)

    for name, size, bold, italic in [
        ("Heading 1", 14, True, False),
        ("Heading 2", 12, True, False),
        ("Heading 3", 12, False, True),
    ]:
        style = styles[name]
        style.font.name = "Times New Roman"
        style._element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
        style.font.size = Pt(size)
        style.font.bold = bold
        style.font.italic = italic
        style.font.color.rgb = RGBColor(0, 0, 0)
        style.paragraph_format.space_before = Pt(12)
        style.paragraph_format.space_after = Pt(6 if name == "Heading 1" else 3)
        style.paragraph_format.keep_with_next = True

    caption = styles["Caption"]
    caption.font.name = "Times New Roman"
    caption._element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
    caption.font.size = Pt(11)
    caption.font.italic = True
    caption.font.color.rgb = RGBColor(0, 0, 0)
    caption.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    caption.paragraph_format.line_spacing_rule = WD_LINE_SPACING.SINGLE
    caption.paragraph_format.space_after = Pt(6)

    if "rezumat" not in styles:
        rez = styles.add_style("rezumat", WD_STYLE_TYPE.PARAGRAPH)
    else:
        rez = styles["rezumat"]
    rez.font.name = "Times New Roman"
    rez._element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
    rez.font.size = Pt(14)
    rez.font.bold = True
    rez.font.color.rgb = RGBColor(0, 0, 0)
    rez.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT
    rez.paragraph_format.space_before = Pt(12)
    rez.paragraph_format.space_after = Pt(12)

    if "table of figures" not in styles:
        tof = styles.add_style("table of figures", WD_STYLE_TYPE.PARAGRAPH)
    else:
        tof = styles["table of figures"]
    tof.font.name = "Times New Roman"
    tof._element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
    tof.font.size = Pt(10)
    tof.font.bold = True
    tof.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT
    tof.paragraph_format.line_spacing_rule = WD_LINE_SPACING.SINGLE
    tof.paragraph_format.space_after = Pt(0)

    if "Code" not in styles:
        code = styles.add_style("Code", WD_STYLE_TYPE.PARAGRAPH)
    else:
        code = styles["Code"]
    code.font.name = "Consolas"
    code._element.rPr.rFonts.set(qn("w:eastAsia"), "Consolas")
    code.font.size = Pt(9)
    code.paragraph_format.line_spacing_rule = WD_LINE_SPACING.SINGLE
    code.paragraph_format.space_before = Pt(6)
    code.paragraph_format.space_after = Pt(6)


def configure_sections(doc: Document) -> None:
    for section in doc.sections:
        section.page_width = Cm(21)
        section.page_height = Cm(29.7)
        section.top_margin = Cm(2)
        section.bottom_margin = Cm(2)
        section.left_margin = Cm(2.5)
        section.right_margin = Cm(2)
        section.header_distance = Cm(1.25)
        section.footer_distance = Cm(1.25)
        section.different_first_page_header_footer = True
        add_page_number(section.footer.paragraphs[0])


def para(doc: Document, text: str = "", *, style: str | None = None, align=None, indent=True):
    p = doc.add_paragraph(style=style)
    if text:
        p.add_run(text)
    if align is not None:
        p.alignment = align
    if indent and style in (None, "Normal"):
        p.paragraph_format.first_line_indent = Cm(1.25)
    return p


def add_heading(doc: Document, text: str, level: int = 1) -> None:
    p = doc.add_paragraph(text, style=f"Heading {level}")
    p.paragraph_format.first_line_indent = Cm(0)


def add_bold_line(doc: Document, text: str, *, align=None) -> None:
    p = doc.add_paragraph()
    p.paragraph_format.first_line_indent = Cm(0)
    if align is not None:
        p.alignment = align
    r = p.add_run(text)
    r.bold = True


def add_toc_entry(doc: Document, title: str, page: int, level: int = 0) -> None:
    p = doc.add_paragraph()
    p.style = doc.styles["Normal"]
    p.paragraph_format.first_line_indent = Cm(0)
    p.paragraph_format.left_indent = Cm(level * 0.6)
    p.paragraph_format.line_spacing_rule = WD_LINE_SPACING.SINGLE
    p.paragraph_format.space_after = Pt(0)
    p.paragraph_format.tab_stops.add_tab_stop(Cm(16.0 - level * 0.2), WD_TAB_ALIGNMENT.RIGHT, WD_TAB_LEADER.DOTS)
    r = p.add_run(title)
    if level == 0:
        r.bold = True
    p.add_run(f"\t{page}")


def add_caption(doc: Document, text: str) -> None:
    p = doc.add_paragraph(text, style="Caption")
    p.paragraph_format.first_line_indent = Cm(0)


def wrap_lines(text: str, width: int) -> list[str]:
    lines: list[str] = []
    for part in text.split("\n"):
        lines.extend(textwrap.wrap(part, width=width) or [""])
    return lines


def create_placeholder_image(number: int, title: str, instruction: str) -> Path:
    FIG_DIR.mkdir(parents=True, exist_ok=True)
    path = FIG_DIR / f"figura_{number:02d}.png"
    if Image is None:
        return path

    width, height = 1300, 690
    img = Image.new("RGB", (width, height), "#F1F5F9")
    draw = ImageDraw.Draw(img)
    try:
        font_big = ImageFont.truetype("arialbd.ttf", 42)
        font_mid = ImageFont.truetype("arial.ttf", 32)
        font_small = ImageFont.truetype("arial.ttf", 27)
    except Exception:
        font_big = ImageFont.load_default()
        font_mid = ImageFont.load_default()
        font_small = ImageFont.load_default()

    border = "#2F4858"
    draw.rectangle((24, 24, width - 24, height - 24), outline=border, width=8)
    draw.rectangle((48, 48, width - 48, 150), fill="#FFFFFF", outline="#CBD5E1", width=2)
    draw.text((72, 78), f"Figura {number}", fill="#2F4858", font=font_big)
    draw.text((260, 85), title, fill="#1E293B", font=font_mid)

    y = 210
    draw.text((72, y), "INSEREAZA CAPTURA AICI:", fill="#2F4858", font=font_mid)
    y += 60
    for line in wrap_lines(instruction, 62):
        draw.text((90, y), line, fill="#334155", font=font_small)
        y += 40

    draw.text((72, height - 98), "Inlocuieste aceasta caseta cu screenshot-ul corespunzator.", fill="#64748B", font=font_small)
    img.save(path)
    return path


FIGURES = [
    ("Structura proiectului in Visual Studio Code", "Pune o captura din VS Code cu folderele app, components, lib, public si data vizibile."),
    ("Configurarea proiectului in package.json", "Pune o captura cu dependintele principale: next, react, typescript, tailwindcss, better-sqlite3, ai si @ai-sdk/openai."),
    ("Tema vizuala definita in app/globals.css", "Pune o captura cu variabilele CSS :root pentru culori, fundal, primary, accent si border."),
    ("Schema bazei de date SQLite", "Pune o captura din lib/db.ts cu tabelele users, sessions, reservations, favorites si host_applications."),
    ("Ruta API pentru asistentul AI", "Pune o captura din app/api/chat/route.ts in zona unde apar streamText, openai('gpt-4o-mini') si tool-urile AI."),
    ("Pagina principala RefMontAI", "Pune screenshot cu hero section, titlul RefMontAI si bara de cautare vizibila."),
    ("Sectiunea de cautare si filtrare", "Pune screenshot cu formularul de cautare/filtrare de pe pagina principala sau pagina Refugii."),
    ("Lista de refugii montane", "Pune screenshot cu pagina /refugii si mai multe carduri de refugii vizibile."),
    ("Cardul unui refugiu", "Pune screenshot apropiat pe un card: imagine, nume, masiv, rating, capacitate si pret."),
    ("Pagina de detalii a refugiului", "Pune screenshot de pe /refugii/[id] cu imaginea, descrierea si informatiile refugiului."),
    ("Zona de rezervare si disponibilitate", "Pune screenshot cu selectorul de data, numarul de persoane si butonul de rezervare."),
    ("Formularul de autentificare", "Pune screenshot cu pagina login sau register, campurile email/parola si butonul de trimitere."),
    ("Dashboard utilizator", "Pune screenshot cu pagina /dashboard, cardurile de cont si accesul la rezervari/favorite."),
    ("Pagina rezervarilor", "Pune screenshot cu /dashboard/rezervari si lista rezervarilor utilizatorului."),
    ("Interfata asistentului AI", "Pune screenshot cu pagina /chat, zona de mesaje si intrebarile sugerate."),
    ("Recomandari generate de AI", "Pune screenshot dupa o intrebare despre refugii, cu raspunsul si cardurile recomandate."),
    ("Formularul Devino gazda", "Pune screenshot cu formularul de trimitere loc refugiu: nume, masiv, capacitate, facilitati si poze."),
    ("Dashboard admin", "Pune screenshot cu /dashboard/admin, statisticile si taburile pentru rezervari si cereri gazda."),
    ("Review cerere gazda", "Pune screenshot cu actiunile admin: aprobare, respingere sau cerere de modificari."),
    ("Notificari utilizator", "Pune screenshot cu meniul de notificari dupa aprobarea sau respingerea unei cereri."),
]


def add_figure(doc: Document, num: int) -> None:
    title, instruction = FIGURES[num - 1]
    path = create_placeholder_image(num, title, instruction)
    if path.exists():
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.first_line_indent = Cm(0)
        p.add_run().add_picture(str(path), width=Cm(14.7))
    else:
        table = doc.add_table(rows=1, cols=1)
        table.autofit = False
        cell = table.cell(0, 0)
        cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        set_cell_shading(cell, "F1F5F9")
        set_cell_border(cell)
        cpara = cell.paragraphs[0]
        cpara.alignment = WD_ALIGN_PARAGRAPH.CENTER
        cpara.add_run(f"Figura {num}: {title}\n{instruction}").bold = True
    add_caption(doc, f"Figura {num} {title}")


def add_code_block(doc: Document, code: str) -> None:
    table = doc.add_table(rows=1, cols=1)
    table.autofit = False
    table.columns[0].width = Cm(15.5)
    cell = table.cell(0, 0)
    set_cell_shading(cell, "F8FAFC")
    set_cell_border(cell, "CBD5E1", "6")
    cell.text = ""
    for i, line in enumerate(code.strip("\n").split("\n")):
        p = cell.paragraphs[0] if i == 0 else cell.add_paragraph()
        p.style = doc.styles["Code"]
        p.paragraph_format.first_line_indent = Cm(0)
        p.add_run(line)


def add_cover(doc: Document) -> None:
    for text in [
        "Universitatea „Stefan cel Mare” Suceava",
        "Facultatea de Economie, Administratie si Afaceri",
        "Programul de Studii: INFORMATICA ECONOMICA",
    ]:
        p = para(doc, text, align=WD_ALIGN_PARAGRAPH.CENTER, indent=False)
        p.paragraph_format.line_spacing_rule = WD_LINE_SPACING.SINGLE

    for _ in range(10):
        para(doc, "", indent=False)

    p = para(doc, "Lucrare de licenta", align=WD_ALIGN_PARAGRAPH.CENTER, indent=False)
    p.runs[0].font.size = Pt(22)
    p.runs[0].bold = True

    p = para(doc, "RefMontAI - Platforma web pentru rezervarea refugiilor montane si asistenta AI", align=WD_ALIGN_PARAGRAPH.CENTER, indent=False)
    p.runs[0].font.size = Pt(16)
    p.runs[0].bold = True

    for _ in range(8):
        para(doc, "", indent=False)

    para(doc, "Conducator stiintific", indent=False)
    p = para(doc, "Lector universitar doctor inginer [Nume coordonator]\t\t\tAbsolvent", indent=False)
    p.paragraph_format.tab_stops.add_tab_stop(Cm(10), WD_TAB_ALIGNMENT.LEFT)
    para(doc, "[Nume student]", indent=False)

    for _ in range(5):
        para(doc, "", indent=False)
    para(doc, "Suceava 2026", align=WD_ALIGN_PARAGRAPH.CENTER, indent=False)
    doc.add_page_break()


def add_front_matter(doc: Document) -> None:
    add_bold_line(doc, "CUPRINS", align=WD_ALIGN_PARAGRAPH.CENTER)
    toc = [
        ("ABREVIERI", 3, 0),
        ("LISTA FIGURILOR SI TABELELOR", 4, 0),
        ("INTRODUCERE", 5, 0),
        ("CAPITOLUL 1 - TEHNOLOGIILE UTILIZATE", 6, 0),
        ("I.1 HTML SI JSX IN NEXT.JS", 6, 1),
        ("I.1.1 Elementele de baza si structurarea continutului", 6, 2),
        ("I.1.2 Formulare si validarea datelor", 7, 2),
        ("I.2 CSS SI TAILWIND CSS", 7, 1),
        ("I.2.1 Design system si variabile CSS", 8, 2),
        ("I.2.2 Layout-uri responsive cu Flexbox si Grid", 8, 2),
        ("I.2.3 Componente UI cu shadcn/ui si Radix UI", 8, 2),
        ("I.3 TYPESCRIPT, REACT SI NEXT.JS", 9, 1),
        ("I.3.1 App Router, pagini si API routes", 9, 2),
        ("I.3.2 Componente client si server", 9, 2),
        ("I.4 JSON SI API-URI", 9, 1),
        ("I.4.1 Rolul JSON in comunicarea client-server", 10, 2),
        ("I.4.2 Validarea datelor cu Zod", 10, 2),
        ("I.5 BAZA DE DATE SQLITE", 10, 1),
        ("I.5.1 Schema si tabelele principale", 11, 2),
        ("I.5.2 Autentificare, sesiuni si rezervari", 11, 2),
        ("I.6 INTELIGENTA ARTIFICIALA SI SERVICII EXTERNE", 11, 1),
        ("I.6.1 Vercel AI SDK si OpenAI", 12, 2),
        ("I.6.2 Open-Meteo si prognoza meteo", 12, 2),
        ("CAPITOLUL 2 - PARTEA PRACTICA", 13, 0),
        ("II.1 PAGINA DE ACASA", 13, 1),
        ("II.2 PAGINA REFUGII", 14, 1),
        ("II.3 PAGINA DETALII REFUGIU SI REZERVARE", 16, 1),
        ("II.4 AUTENTIFICARE SI DASHBOARD UTILIZATOR", 17, 1),
        ("II.5 ASISTENTUL AI", 19, 1),
        ("II.6 DEVINO GAZDA SI ADMINISTRARE", 21, 1),
        ("II.7 API SI PERSISTENTA DATELOR", 24, 1),
        ("CONCLUZII", 26, 0),
        ("BIBLIOGRAFIE", 29, 0),
    ]
    for item in toc:
        add_toc_entry(doc, *item)

    doc.add_page_break()

    add_heading(doc, "Abrevieri", 1)
    abbreviations = [
        ("AI", "Artificial Intelligence, tehnologie folosita pentru generarea raspunsurilor asistentului RefMontAI."),
        ("API", "Application Programming Interface, interfata prin care clientul comunica cu serverul sau cu servicii externe."),
        ("CSS", "Cascading Style Sheets, limbaj pentru stilizarea interfetei."),
        ("HTML", "HyperText Markup Language, limbaj de structurare a paginilor web."),
        ("HTTP", "Protocol de comunicare folosit pentru cereri si raspunsuri intre browser si server."),
        ("JSON", "JavaScript Object Notation, format de schimb de date folosit in rutele API."),
        ("JSX", "Sintaxa folosita in React pentru descrierea interfetelor in fisiere TypeScript/JavaScript."),
        ("RSC", "React Server Components, mecanism folosit de Next.js pentru randarea componentelor pe server."),
        ("SQL", "Structured Query Language, limbaj utilizat pentru interogarea bazei de date."),
        ("SQLite", "Sistem de gestiune a bazelor de date relationale, incorporat local in aplicatie."),
        ("UI", "User Interface, interfata vizuala a aplicatiei."),
        ("UX", "User Experience, experienta generala a utilizatorului in aplicatie."),
    ]
    for key, meaning in abbreviations:
        p = doc.add_paragraph()
        p.paragraph_format.first_line_indent = Cm(0)
        run = p.add_run(f"{key} - ")
        run.bold = True
        p.add_run(meaning)

    doc.add_page_break()

    add_heading(doc, "Lista figurilor si tabelelor", 1)
    fig_pages = [6, 7, 8, 10, 12, 13, 14, 15, 15, 16, 17, 18, 18, 19, 20, 21, 22, 22, 23, 23]
    for idx, (title, _) in enumerate(FIGURES, start=1):
        p = doc.add_paragraph(style="table of figures")
        p.paragraph_format.first_line_indent = Cm(0)
        p.paragraph_format.tab_stops.add_tab_stop(Cm(16), WD_TAB_ALIGNMENT.RIGHT, WD_TAB_LEADER.DOTS)
        p.add_run(f"Figura {idx} {title}")
        p.add_run(f"\t{fig_pages[idx - 1]}")

    p = doc.add_paragraph(style="table of figures")
    p.paragraph_format.first_line_indent = Cm(0)
    p.paragraph_format.tab_stops.add_tab_stop(Cm(16), WD_TAB_ALIGNMENT.RIGHT, WD_TAB_LEADER.DOTS)
    p.add_run("Tabel 1 Structura tabelelor SQLite")
    p.add_run("\t11")

    doc.add_page_break()


def add_introduction(doc: Document) -> None:
    add_heading(doc, "Introducere", 1)
    intro_paragraphs = [
        "Aplicatia RefMontAI reprezinta o platforma web dedicata persoanelor care planifica ture montane in Romania si au nevoie de informatii centralizate despre refugii, disponibilitate, conditii de acces si vreme. Proiectul combina o interfata moderna de cautare cu functionalitati de rezervare si cu un asistent AI specializat pe domeniul montan.",
        "Ideea aplicatiei porneste de la o nevoie practica: refugiile montane sunt raspandite in zone diferite, iar informatiile despre capacitate, amplasare, dotari sau conditii pot fi greu de comparat rapid. RefMontAI propune o solutie unitara, in care utilizatorul poate consulta o lista de refugii, poate filtra dupa masiv, capacitate sau dificultate si poate accesa detalii relevante pentru pregatirea turei.",
        "Pe langa functiile de prezentare, platforma include un flux complet de cont utilizator. Un vizitator se poate inregistra, se poate autentifica, poate salva refugii favorite si poate realiza rezervari pentru o anumita data. Aplicatia gestioneaza disponibilitatea in functie de capacitatea fiecarui refugiu si de rezervarile deja introduse in sistem, evitand depasirea numarului maxim de locuri.",
        "Un element distinctiv al proiectului este asistentul AI. Acesta raspunde in limba romana si este limitat la intrebari despre refugii, zone montane, trasee, vreme si siguranta pe munte. Pentru recomandari, asistentul foloseste datele existente in aplicatie, iar pentru prognoza meteo se integreaza cu serviciul Open-Meteo.",
        "Din punct de vedere tehnic, RefMontAI este construit cu Next.js, React, TypeScript si Tailwind CSS. Backend-ul este inclus in acelasi proiect prin rutele API din App Router, iar persistenta datelor este realizata cu SQLite prin biblioteca better-sqlite3. Aceasta arhitectura permite dezvoltarea rapida a unei aplicatii full-stack fara separarea intr-un proiect frontend si un proiect backend distinct.",
        "Lucrarea este structurata in doua capitole principale. Primul capitol prezinta tehnologiile utilizate si rolul lor in proiect. Al doilea capitol descrie partea practica, adica paginile, fluxurile si functionalitatile implementate in aplicatia RefMontAI.",
    ]
    for text in intro_paragraphs:
        para(doc, text)


def add_chapter_one(doc: Document) -> None:
    doc.add_page_break()
    add_heading(doc, "Capitolul 1 - TEHNOLOGIILE UTILIZATE", 1)
    para(doc, "Dezvoltarea proiectului RefMontAI s-a bazat pe tehnologii web moderne, orientate catre aplicatii interactive, usor de extins si capabile sa includa atat interfata utilizatorului, cat si logica server-side. In acest capitol sunt prezentate tehnologiile principale si modul in care acestea contribuie la functionarea platformei.")

    add_heading(doc, "I.1 HTML si JSX in Next.js", 2)
    para(doc, "HTML ramane baza oricarei interfete web, insa in proiectul RefMontAI structura paginilor este descrisa prin JSX, sintaxa utilizata de React. In locul unor fisiere HTML separate, continutul este construit in componente TypeScript si randat de Next.js.")
    para(doc, "Fisierele din folderul app definesc rutele aplicatiei. De exemplu, app/page.tsx reprezinta pagina principala, app/refugii/page.tsx reprezinta lista de refugii, iar app/refugii/[id]/page.tsx reprezinta pagina dinamica pentru un refugiu selectat.")
    add_figure(doc, 1)

    add_heading(doc, "I.1.1 Elementele de baza si structurarea continutului", 3)
    para(doc, "Structurarea continutului este realizata prin elemente semantice precum header, main, section si footer. Acestea ajuta la organizarea paginilor si contribuie la accesibilitate. Componente precum Header, Footer, SearchBox sau RefugeCard separa interfata in blocuri usor de reutilizat.")
    para(doc, "Pagina principala foloseste o zona de tip hero, sectiuni pentru refugii recomandate, destinatii populare si promovarea asistentului AI. Aceasta impartire reflecta o arhitectura componentizata, in care fiecare bucata vizuala are responsabilitate clara.")
    add_code_block(doc, """
<main className="flex-1">
  <section className="relative overflow-hidden bg-background">
    <SearchBox />
  </section>
  <FeaturedRefuges />
  <PopularDestinations />
  <AIChatPromo />
</main>
""")

    add_heading(doc, "I.1.2 Formulare si validarea datelor", 3)
    para(doc, "Formularele sunt prezente in mai multe zone ale aplicatiei: autentificare, inregistrare, rezervare, modificarea contului si trimiterea unei cereri pentru a deveni gazda. Aceste formulare colecteaza date de la utilizator si trimit cereri HTTP catre rutele API corespunzatoare.")
    para(doc, "Validarea are loc atat in interfata, prin controale si mesaje de eroare, cat si pe server, unde datele sunt verificate inainte de a fi salvate. Pentru anumite endpoint-uri se foloseste biblioteca Zod, iar pentru fluxurile cu fisiere se verifica extensia, dimensiunea si numarul maxim de imagini incarcate.")

    add_heading(doc, "I.2 CSS si Tailwind CSS", 2)
    para(doc, "Stilizarea proiectului este realizata cu Tailwind CSS 4. In locul unor fisiere CSS mari cu clase scrise manual, proiectul foloseste clase utilitare direct in componente. Aceasta abordare accelereaza dezvoltarea si pastreaza consistenta vizuala intre pagini.")
    para(doc, "Fisierul app/globals.css defineste tema principala a aplicatiei, incluzand culorile pentru fundal, text, carduri, borduri, accent si elemente interactive. Paleta este inspirata de zona montana, folosind nuante de albastru-gri si verde.")
    add_figure(doc, 2)
    add_figure(doc, 3)

    add_heading(doc, "I.2.1 Design system si variabile CSS", 3)
    para(doc, "Tema aplicatiei foloseste variabile CSS precum --background, --foreground, --primary si --accent. Aceste variabile sunt apoi conectate cu Tailwind prin directiva @theme inline, astfel incat clase precum bg-background sau text-primary sa fie disponibile in toate componentele.")
    para(doc, "Aceasta metoda permite modificarea rapida a identitatii vizuale. Daca se schimba valoarea culorii primare, toate butoanele, linkurile si elementele care folosesc clasa text-primary sau bg-primary se actualizeaza uniform.")

    add_heading(doc, "I.2.2 Layout-uri responsive cu Flexbox si Grid", 3)
    para(doc, "RefMontAI este proiectat pentru a functiona atat pe desktop, cat si pe dispozitive mobile. Layout-urile folosesc Flexbox si CSS Grid prin clase Tailwind precum flex, grid, grid-cols, gap, md:grid-cols si lg:px-8.")
    para(doc, "Pe pagina principala, sectiunea hero se reorganizeaza in functie de dimensiunea ecranului. Pe ecrane mici imaginea este redusa, iar pe desktop structura devine mai ampla, cu spatiu generos pentru titlu, descriere si zona de cautare.")

    add_heading(doc, "I.2.3 Componente UI cu shadcn/ui si Radix UI", 3)
    para(doc, "Proiectul include o colectie extinsa de componente in folderul components/ui. Acestea provin din ecosistemul shadcn/ui si sunt construite peste primitive Radix UI. Printre componente se regasesc butoane, dialoguri, dropdown-uri, tabs, toast-uri, carduri, calendare si campuri de formular.")
    para(doc, "Avantajul acestui sistem este ca aplicatia dispune de componente accesibile, coerente si usor de personalizat. In plus, folosirea bibliotecii lucide-react ofera iconite moderne, potrivite pentru actiuni precum cautare, rezervare, notificari sau acces la cont.")

    add_heading(doc, "I.3 TypeScript, React si Next.js", 2)
    para(doc, "TypeScript adauga tipare statica peste JavaScript si reduce riscul erorilor in timpul dezvoltarii. In proiect, tipurile sunt folosite pentru utilizatori, rezervari, refugii, cereri de gazda si raspunsuri API. Interfetele definite in lib/db.ts sau lib/refuges-data.ts descriu clar forma datelor folosite.")
    para(doc, "React este biblioteca prin care sunt construite componentele vizuale, iar Next.js ofera structura full-stack a aplicatiei. Prin App Router, fiecare folder din app poate deveni ruta, pagina sau endpoint API.")

    add_heading(doc, "I.3.1 App Router, pagini si API routes", 3)
    para(doc, "App Router imparte aplicatia in doua categorii principale: pagini vizibile utilizatorului si rute API. Paginile au fisiere page.tsx, iar endpoint-urile server-side au fisiere route.ts. Aceasta organizare face proiectul intuitiv, deoarece structura folderelor reflecta structura URL-urilor.")
    para(doc, "De exemplu, app/api/reservations/route.ts gestioneaza crearea si listarea rezervarilor, iar app/api/refuges/weather/route.ts furnizeaza prognoza meteo pentru un refugiu sau masiv montan.")

    add_heading(doc, "I.3.2 Componente client si server", 3)
    para(doc, "Next.js permite combinarea componentelor server cu componente client. Paginile care au nevoie de date protejate, cum ar fi dashboard-ul sau pagina de rezervari, ruleaza pe server si verifica sesiunea utilizatorului. Componentele interactive, precum butonul de favorite sau formularul de gazda, folosesc directiva use client.")
    para(doc, "Aceasta separare imbunatateste performanta si securitatea. Datele sensibile pot fi verificate pe server, iar interactiunile dinamice raman fluide in browser.")

    add_heading(doc, "I.4 JSON si API-uri", 2)
    para(doc, "JSON este formatul principal prin care aplicatia schimba date intre client si server. Cand utilizatorul apasa un buton sau trimite un formular, componentele client fac cereri fetch catre rutele API, iar raspunsurile sunt returnate de regula prin NextResponse.json.")
    para(doc, "Exemple de astfel de date sunt lista refugiilor, disponibilitatea pentru o data, informatiile utilizatorului autentificat, notificarile sau raspunsurile pentru favorite.")

    add_heading(doc, "I.4.1 Rolul JSON in comunicarea client-server", 3)
    para(doc, "In proiect, JSON simplifica transferul obiectelor complexe. Un refugiu poate include nume, masiv, altitudine, capacitate, pret, facilitati, coordonate si imagine. Aceste date sunt trimise catre interfata si transformate in carduri vizuale.")
    add_code_block(doc, """
return NextResponse.json({
  refuges: getAllRefuges()
})
""")

    add_heading(doc, "I.4.2 Validarea datelor cu Zod", 3)
    para(doc, "Zod este folosit pentru validarea unor payload-uri API, precum adaugarea la favorite sau instrumentele AI. Prin scheme de validare, aplicatia verifica daca datele primite au formatul corect inainte de procesare.")
    para(doc, "Validarea este importanta pentru securitate si stabilitate. Fara aceasta etapa, un client ar putea trimite campuri incomplete sau valori gresite, ceea ce ar putea produce erori in baza de date sau in logica aplicatiei.")

    add_heading(doc, "I.5 Baza de date SQLite", 2)
    para(doc, "Persistenta datelor este realizata cu SQLite, prin biblioteca better-sqlite3. Baza de date se afla in folderul data si este initializata automat la pornirea aplicatiei. Daca tabelele nu exista, acestea sunt create prin instructiuni CREATE TABLE.")
    add_figure(doc, 4)

    add_heading(doc, "I.5.1 Schema si tabelele principale", 3)
    para(doc, "Schema bazei de date include tabele pentru utilizatori, sesiuni, rezervari, favorite, cereri de gazda, notificari si ferestre de consum API. Aceasta structura acopera fluxurile importante ale aplicatiei.")
    table = doc.add_table(rows=1, cols=3)
    table.style = "Table Grid"
    hdr = table.rows[0].cells
    hdr[0].text = "Tabel"
    hdr[1].text = "Rol"
    hdr[2].text = "Campuri reprezentative"
    for cell in hdr:
        set_cell_shading(cell, "E2E8F0")
        set_cell_border(cell, "64748B", "8")
        for p in cell.paragraphs:
            p.paragraph_format.first_line_indent = Cm(0)
            p.runs[0].bold = True
    rows = [
        ("users", "stocheaza conturile utilizatorilor", "id, name, email, password_hash"),
        ("sessions", "pastreaza sesiunile active", "token_hash, user_id, expires_at"),
        ("reservations", "retine rezervarile efectuate", "refuge_id, arrival_date, guests, status"),
        ("favorites", "asociaza utilizatori cu refugii favorite", "user_id, refuge_id"),
        ("host_applications", "gestioneaza cererile de tip Devino gazda", "place_name, mountain_range, capacity, status"),
        ("notifications", "salveaza mesajele trimise utilizatorilor", "type, title, message, read_at"),
    ]
    for row in rows:
        cells = table.add_row().cells
        for idx, value in enumerate(row):
            cells[idx].text = value
            set_cell_border(cells[idx], "CBD5E1", "4")
            for p in cells[idx].paragraphs:
                p.paragraph_format.first_line_indent = Cm(0)
                p.paragraph_format.line_spacing_rule = WD_LINE_SPACING.SINGLE
    add_caption(doc, "Tabel 1 Structura tabelelor SQLite")

    add_heading(doc, "I.5.2 Autentificare, sesiuni si rezervari", 3)
    para(doc, "Autentificarea este implementata custom. Parolele sunt criptate cu bcryptjs, iar sesiunile sunt create prin token-uri generate aleator. In browser se salveaza doar cookie-ul de sesiune, configurat HTTP-only, ceea ce reduce riscul accesarii lui prin JavaScript.")
    para(doc, "Rezervarile sunt verificate inainte de salvare. Aplicatia calculeaza cate locuri sunt deja ocupate pentru un refugiu si o data selectata, apoi compara rezultatul cu numarul de persoane introdus de utilizator. Daca nu mai exista suficiente locuri, rezervarea este respinsa.")

    add_heading(doc, "I.6 Inteligenta artificiala si servicii externe", 2)
    para(doc, "RefMontAI include un asistent AI specializat, integrat prin Vercel AI SDK si furnizorul OpenAI. Spre deosebire de un chatbot general, acesta are reguli de domeniu si instrumente dedicate pentru cautarea refugiilor, verificarea vremii si listarea masivelor disponibile.")
    add_figure(doc, 5)

    add_heading(doc, "I.6.1 Vercel AI SDK si OpenAI", 3)
    para(doc, "Endpoint-ul app/api/chat/route.ts foloseste streamText pentru a transmite raspunsurile progresiv catre interfata. Modelul configurat este gpt-4o-mini, iar mesajele sunt validate inainte de trimitere. Sistemul defineste reguli clare: asistentul raspunde doar la subiecte montane si foloseste instrumentele interne cand utilizatorul cere recomandari sau vreme.")
    para(doc, "Pentru controlul costurilor, proiectul include o limita zilnica de cereri AI pe utilizator. Limita se salveaza in tabelul api_usage_windows si poate fi configurata prin variabile de mediu precum REFMONTAI_CHAT_DAILY_LIMIT.")

    add_heading(doc, "I.6.2 Open-Meteo si prognoza meteo", 3)
    para(doc, "Prognoza meteo este obtinuta prin API-ul Open-Meteo. Aplicatia cauta coordonatele refugiului sau ale masivului montan, apoi solicita temperatura minima si maxima, probabilitatea de precipitatii, viteza vantului si codul meteo.")
    para(doc, "Daca data este prea indepartata sau serviciul nu intoarce informatii, aplicatia trateaza situatia separat si nu inventeaza valori reale. In chat, utilizatorul este avertizat cand datele sunt estimative si trebuie reverificate inainte de plecare.")


def add_chapter_two(doc: Document) -> None:
    doc.add_page_break()
    add_heading(doc, "Capitolul 2 - PARTEA PRACTICA", 1)
    para(doc, "Partea practica descrie modul in care tehnologiile prezentate anterior sunt aplicate in RefMontAI. Capitolul urmareste principalele pagini si fluxuri ale platformei, de la accesarea paginii de acasa pana la rezervare, interactiunea cu asistentul AI si administrarea cererilor trimise de gazde.")

    add_heading(doc, "II.1 Pagina de acasa", 2)
    para(doc, "Pagina de acasa are rolul de a introduce utilizatorul in aplicatie si de a-l directiona rapid catre cautarea unui refugiu. Zona superioara contine titlul principal, o descriere scurta si imaginea montana care sustine identitatea vizuala a proiectului.")
    para(doc, "Aceasta pagina functioneaza ca punct de orientare pentru toate functionalitatile importante. Utilizatorul nu este obligat sa parcurga meniuri complicate pentru a intelege scopul aplicatiei, deoarece mesajul principal explica imediat ca RefMontAI ajuta la gasirea unui refugiu potrivit pentru tura planificata. Din punct de vedere vizual, pagina foloseste o compozitie simpla, cu text in partea stanga si o imagine montana in partea dreapta, pentru a crea o asociere directa intre aplicatie si domeniul turismului montan.")
    para(doc, "Header-ul ramane vizibil in partea superioara si contine legaturi catre sectiunile principale ale site-ului. Acesta permite accesul rapid la lista de refugii, chat-ul AI, autentificare si zona de cont. Prin pastrarea aceleiasi componente Header pe mai multe pagini, aplicatia mentine o experienta unitara si usor de recunoscut.")
    add_figure(doc, 6)
    para(doc, "Sub zona hero se afla componenta SearchBox. Aceasta permite utilizatorului sa caute refugii si sa porneasca explorarea zonelor montane. In continuare sunt afisate refugii recomandate, destinatii populare si o sectiune dedicata asistentului AI.")
    para(doc, "Componenta de cautare este importanta deoarece transforma pagina de acasa dintr-o simpla pagina de prezentare intr-un punct de interactiune. Utilizatorul poate introduce termenii doriti sau poate selecta o zona montana, iar aplicatia il directioneaza catre rezultatele potrivite. Astfel, fluxul de utilizare incepe imediat de pe prima pagina.")
    para(doc, "Sectiunile cu refugii recomandate si destinatii populare au rolul de a incuraja explorarea. Ele prezinta exemple relevante din baza de date si reduc efortul utilizatorului care nu stie exact ce refugiu cauta. In acelasi timp, promovarea asistentului AI introduce functionalitatea inteligenta a proiectului si arata ca platforma poate oferi nu doar liste de rezultate, ci si recomandari contextualizate.")
    add_figure(doc, 7)

    add_heading(doc, "II.2 Pagina Refugii", 2)
    para(doc, "Pagina Refugii prezinta lista completa a locurilor disponibile in aplicatie. Datele provin din catalogul static definit in lib/refuges-data.ts si din cererile de gazda aprobate de administratori. Aceasta combinatie permite extinderea platformei fara modificarea permanenta a codului pentru fiecare loc nou.")
    para(doc, "Din punct de vedere functional, pagina are rolul de catalog principal. Utilizatorul poate compara rapid mai multe refugii si poate decide care dintre ele corespunde cel mai bine traseului sau grupului sau. Informatiile afisate sunt alese astfel incat sa ofere o imagine de ansamblu: masivul montan, capacitatea, nivelul de dificultate, pretul si imaginea locului.")
    para(doc, "Lista de refugii este construita pe baza functiei getAllRefuges, care reuneste refugiile statice cu cele aprobate de administratori. Aceasta abordare este utila deoarece proiectul poate porni cu un set initial de date, dar poate fi extins ulterior prin contributiile utilizatorilor care trimit locuri noi prin formularul Devino gazda.")
    add_figure(doc, 8)
    para(doc, "Fiecare refugiu este redat printr-un card care include imagine, nume, masiv, capacitate, rating, dificultate si pret. Cardul functioneaza ca punct de intrare catre pagina de detalii.")
    para(doc, "Cardurile sunt proiectate pentru scanare rapida. Imaginea atrage atentia, numele refugiului stabileste identitatea locului, iar informatiile numerice ajuta la comparatie. Capacitatea este relevanta pentru grupuri, pretul sustine decizia de rezervare, iar dificultatea ofera un indiciu despre accesibilitatea zonei.")
    para(doc, "Butonul sau legatura din card duce utilizatorul catre pagina individuala a refugiului. Prin aceasta organizare, pagina Refugii ramane aerisita, iar informatiile detaliate sunt pastrate pentru o etapa ulterioara a fluxului. Separarea dintre lista si pagina de detalii este o practica frecventa in aplicatiile web, deoarece simplifica navigarea si evita incarcarea excesiva a paginii principale de rezultate.")
    add_figure(doc, 9)

    add_heading(doc, "II.3 Pagina detalii refugiu si rezervare", 2)
    para(doc, "Pagina de detalii a refugiului ofera informatii complete despre locul selectat. Utilizatorul poate consulta descrierea, dotarile, altitudinea, coordonatele, dificultatea si imaginile asociate. Aceasta pagina este importanta deoarece sustine decizia de rezervare.")
    para(doc, "Spre deosebire de cardul din lista, pagina de detalii permite prezentarea unui refugiu intr-un mod mai amplu. Aici utilizatorul poate intelege ce conditii ofera locul, cate persoane poate primi, ce facilitati exista si in ce zona montana se afla. Informatiile sunt utile mai ales pentru planificarea turelor, unde deciziile trebuie luate in functie de distanta, vreme, echipament si numarul participantilor.")
    para(doc, "Imaginile au un rol major in aceasta pagina, deoarece transmit rapid starea si specificul refugiului. Pentru un proiect de acest tip, partea vizuala nu este doar decorativa, ci sprijina increderea utilizatorului. O fotografie clara poate ajuta la identificarea locului si la evaluarea conditiilor inainte de plecare.")
    add_figure(doc, 10)
    para(doc, "Zona de rezervare permite selectarea datei, a numarului de persoane si confirmarea intentiei de rezervare. Inainte de salvare, serverul verifica disponibilitatea reala pentru data aleasa. Daca refugiul este ocupat complet, aplicatia blocheaza rezervarea.")
    para(doc, "Fluxul de rezervare este construit astfel incat utilizatorul sa primeasca feedback inainte de trimiterea finala. Data selectata este folosita pentru calcularea locurilor disponibile, iar numarul de persoane este comparat cu capacitatea ramasa. In acest mod, aplicatia evita situatiile in care doua grupuri rezerva simultan peste limita reala a refugiului.")
    para(doc, "Pe server, logica de disponibilitate se afla in lib/user-data.ts. Functia de creare a rezervarii ruleaza intr-o tranzactie si verifica din nou capacitatea inainte de salvare. Aceasta verificare dubla este importanta deoarece validarea din interfata poate fi ocolita, in timp ce validarea server-side ramane sursa reala de siguranta a datelor.")
    add_figure(doc, 11)

    add_heading(doc, "II.4 Autentificare si dashboard utilizator", 2)
    para(doc, "Pentru a accesa functionalitatile personale, utilizatorul trebuie sa se autentifice. Formularele de login si register trimit date catre rutele API app/api/auth/login si app/api/auth/register. Dupa autentificare, aplicatia creeaza o sesiune si seteaza cookie-ul refmontai_session.")
    para(doc, "Autentificarea este necesara pentru actiuni care trebuie asociate unui cont: rezervari, favorite, cereri de gazda, notificari si modificarea setarilor personale. In acest fel, aplicatia separa zona publica, accesibila oricarui vizitator, de zona privata, unde datele sunt legate de utilizatorul curent.")
    para(doc, "La inregistrare, parola nu este salvata in clar, ci este transformata intr-un hash folosind biblioteca bcryptjs. La autentificare, parola introdusa este comparata cu hash-ul existent. Dupa validare, serverul creeaza un token de sesiune, il salveaza sub forma de hash in baza de date si trimite browserului un cookie HTTP-only.")
    add_figure(doc, 12)
    para(doc, "Dashboard-ul utilizatorului centralizeaza accesul la rezervari, favorite, locuri trimise si setarile contului. Prin aceasta pagina, utilizatorul poate urmari activitatea sa in platforma si poate modifica datele de cont.")
    para(doc, "Dashboard-ul este o pagina de tip centru de control. In loc ca utilizatorul sa caute separat fiecare functionalitate, aplicatia ii ofera o zona unica de navigare catre actiunile personale. Aceasta organizare este utila pentru experienta de utilizare, deoarece reduce numarul de pasi necesari pentru gestionarea contului.")
    para(doc, "Din punct de vedere tehnic, paginile din dashboard ruleaza dinamic si verifica sesiunea prin functia requireCurrentUser. Daca utilizatorul nu este autentificat, acesta este redirectionat catre pagina de login. Aceasta protectie previne accesarea directa a URL-urilor private fara o sesiune valida.")
    add_figure(doc, 13)
    para(doc, "Pagina de rezervari afiseaza istoricul rezervarilor si permite anularea celor active. Rezervarile trecute sunt marcate automat ca finalizate, pe baza datei de sosire.")
    para(doc, "Pentru fiecare rezervare sunt pastrate informatii precum refugiul ales, data sosirii, numarul de persoane, pretul total si statusul. Statusurile posibile permit diferentierea intre rezervari active, anulate si finalizate. Aceasta evidenta este importanta atat pentru utilizator, cat si pentru partea administrativa a aplicatiei.")
    para(doc, "Anularea unei rezervari este disponibila doar pentru rezervarile care nu au fost deja finalizate. Serverul verifica proprietarul rezervarii, astfel incat un utilizator sa nu poata modifica rezervarile altui cont. Dupa anulare, cache-ul de disponibilitate este invalidat, iar locurile devin din nou disponibile pentru data respectiva.")
    add_figure(doc, 14)

    add_heading(doc, "II.5 Asistentul AI", 2)
    para(doc, "Asistentul AI este accesibil din pagina /chat si este gandit ca un ghid rapid pentru planificarea turelor montane. Interfata contine o zona de conversatie, intrebari sugerate si un camp de introducere a mesajului.")
    para(doc, "Rolul asistentului este de a transforma interactiunea cu platforma intr-o discutie naturala. In loc sa foloseasca doar filtre si meniuri, utilizatorul poate formula cereri precum recomandari pentru un anumit masiv, cautarea unui refugiu cu un numar minim de locuri sau verificarea vremii pentru o data specifica.")
    para(doc, "Interfata chat-ului este construita ca o componenta client, deoarece mesajele, starea de incarcare si derularea conversatiei trebuie actualizate in timp real in browser. Raspunsurile sunt transmise progresiv prin Vercel AI SDK, ceea ce face ca utilizatorul sa vada raspunsul pe masura ce este generat, fara sa astepte finalizarea completa a procesarii.")
    add_figure(doc, 15)
    para(doc, "Cand utilizatorul cere recomandari, asistentul foloseste instrumentul getRefugeRecommendations. Acesta filtreaza refugiile dupa masiv, dificultate, capacitate minima si data, apoi intoarce carduri cu rezultate relevante. Pentru vreme se foloseste instrumentul getWeather, care consulta Open-Meteo.")
    para(doc, "Un aspect important este faptul ca asistentul nu trebuie sa inventeze refugii sau preturi. El este instruit sa foloseasca datele reale existente in aplicatie. Astfel, recomandarile generate sunt conectate la catalogul de refugii si la disponibilitatea calculata pe baza rezervarilor salvate.")
    para(doc, "Sistemul include reguli clare de domeniu: asistentul raspunde doar la intrebari despre refugii, zone montane, trasee, echipament, vreme si planificarea turelor. Daca utilizatorul cere subiecte fara legatura cu muntele, asistentul refuza scurt si il redirectioneaza catre scopul aplicatiei. Aceasta limitare creste relevanta raspunsurilor si mentine proiectul concentrat pe domeniul ales.")
    para(doc, "Pentru controlul utilizarii API-ului OpenAI, fiecare utilizator are o limita zilnica de cereri. Aceasta limita este memorata in baza de date in functie de utilizator, ruta si zi. Prin aceasta metoda, aplicatia evita consumul necontrolat al resurselor externe si poate oferi mesaje clare atunci cand limita este atinsa.")
    add_figure(doc, 16)

    add_heading(doc, "II.6 Devino gazda si administrare", 2)
    para(doc, "Fluxul Devino gazda permite utilizatorilor autentificati sa propuna un nou loc de refugiu. Formularul colecteaza numele locului, masivul, capacitatea, descrierea, pretul, facilitatile, telefonul si pozele. Fisierele incarcate sunt salvate in public/uploads/host-applications.")
    para(doc, "Acest flux extinde aplicatia dincolo de un catalog fix. Utilizatorii pot contribui cu locuri noi, iar administratorii decid daca acestea sunt potrivite pentru publicare. Astfel, RefMontAI poate evolua in timp si poate include locuri introduse de comunitate, fara ca fiecare adaugare sa presupuna modificarea manuala a fisierului cu refugii statice.")
    para(doc, "Formularul impune mai multe reguli de validare: numele trebuie completat, masivul trebuie sa faca parte din lista acceptata, capacitatea trebuie sa fie un numar valid, descrierea trebuie sa fie suficient de detaliata, telefonul trebuie sa aiba un format corect, iar imaginile trebuie sa fie JPG, PNG sau WebP si sa nu depaseasca limita de dimensiune. Aceste reguli reduc riscul introducerii unor date incomplete sau nepotrivite.")
    add_figure(doc, 17)
    para(doc, "Administratorul poate verifica cererile din dashboard-ul dedicat. Cererile pot fi aprobate, respinse definitiv sau trimise inapoi pentru modificari. La fiecare decizie importanta, utilizatorul primeste o notificare.")
    para(doc, "Dashboard-ul admin ofera o imagine de ansamblu asupra activitatii platformei. Pe langa cererile de gazda, acesta prezinta statistici despre rezervari, venituri estimate, cereri in asteptare si locuri aprobate. Aceste informatii sunt utile pentru monitorizarea proiectului si pentru intelegerea modului in care utilizatorii interactioneaza cu platforma.")
    add_figure(doc, 18)
    para(doc, "Procesul de review este construit in jurul statusurilor pending, approved, rejected si needs_changes. O cerere noua porneste in starea pending, iar administratorul poate alege una dintre actiunile disponibile. Daca cererea este aprobata, locul propus devine refugiu vizibil in lista publica. Daca este respinsa definitiv, fisierele asociate pot fi sterse pentru a nu pastra date inutile.")
    add_figure(doc, 19)
    para(doc, "Statusul needs_changes este util atunci cand locul propus poate fi acceptat, dar informatiile trimise nu sunt suficiente. In acest caz, utilizatorul primeste o notificare cu motivul cererii de modificare si poate retrimite formularul revizuit. Acest mecanism creeaza un flux de comunicare intre administrator si utilizator, fara a fi nevoie de contact extern aplicatiei.")
    para(doc, "Sistemul de notificari sustine transparenta procesului. Utilizatorul este informat atunci cand cererea sa este aprobata, respinsa sau necesita modificari. Notificarile sunt salvate in SQLite si pot fi marcate ca citite, ceea ce permite pastrarea unui istoric scurt al evenimentelor importante din cont.")
    add_figure(doc, 20)

    add_heading(doc, "II.7 API si persistenta datelor", 2)
    para(doc, "API-ul aplicatiei este organizat in rute clare: auth pentru autentificare, account pentru cont, refuges pentru date despre refugii, reservations pentru rezervari, favorites pentru favorite, notifications pentru notificari, host-applications pentru cereri de gazda si chat pentru asistentul AI.")
    para(doc, "Fiecare ruta API are o responsabilitate bine delimitata. Rutele de autentificare creeaza sau elimina sesiuni, rutele de cont actualizeaza emailul si parola, rutele pentru refugii returneaza date publice, iar rutele pentru rezervari verifica utilizatorul curent si modifica doar rezervarile acestuia. Aceasta separare ajuta la mentenanta codului si la identificarea rapida a zonei unde trebuie facuta o modificare.")
    para(doc, "Aceasta structura face ca aplicatia sa fie usor de intretinut. Fiecare ruta are responsabilitate proprie, iar logica reutilizabila este mutata in fisiere din lib. De exemplu, lib/user-data.ts contine functiile pentru rezervari si favorite, iar lib/host-applications.ts contine logica pentru cererile de gazda.")
    para(doc, "Folderul lib functioneaza ca strat de servicii interne. In loc ca fiecare ruta API sa contina interogari SQL si reguli de business scrise direct in endpoint, logica este grupata in fisiere specializate. Aceasta organizare reduce duplicarea si permite reutilizarea acelorasi functii atat in paginile server-side, cat si in API routes.")
    para(doc, "Persistenta datelor este gestionata prin better-sqlite3, o biblioteca sincrona si rapida pentru accesarea SQLite din Node.js. La pornire, aplicatia se asigura ca folderul data exista, deschide baza refmontai.sqlite, activeaza WAL si foreign keys, apoi creeaza tabelele daca acestea lipsesc. Prin aceasta initializare automata, proiectul poate fi rulat local fara configurarea manuala a unui server de baze de date.")
    para(doc, "Persistenta prin SQLite este potrivita pentru prototip, aplicatie educationala si proiect de licenta, deoarece nu necesita un server separat de baze de date. Pentru o varianta de productie cu trafic ridicat, arhitectura ar putea fi extinsa ulterior catre PostgreSQL sau un serviciu de baze de date gestionat.")
    para(doc, "In ceea ce priveste securitatea, aplicatia foloseste mai multe masuri de baza: parole hash-uite, sesiuni salvate prin token hash, cookie HTTP-only, validari server-side si headere de securitate configurate in next.config.mjs. Aceste elemente nu elimina toate riscurile posibile, dar demonstreaza o abordare orientata catre protectia datelor si catre separarea corecta dintre zona publica si zona privata.")
    para(doc, "Prin combinarea API-urilor interne cu SQLite, RefMontAI obtine o arhitectura compacta si usor de demonstrat. Toate fluxurile importante se gasesc in acelasi proiect, ceea ce simplifica dezvoltarea, testarea si prezentarea aplicatiei in contextul unei lucrari de licenta.")


def add_conclusions_and_bibliography(doc: Document) -> None:
    doc.add_page_break()
    add_heading(doc, "Concluzii", 1)
    for text in [
        "Dezvoltarea aplicației RefMontAI a reprezentat o provocare complexă și instructivă, prin care am putut aplica în mod practic cunoștințele dobândite în domeniul programării web. Proiectul a pornit de la ideea realizării unei platforme dedicate refugiilor montane din România, dar a evoluat într-o aplicație full-stack care include căutare, prezentare de informații, conturi de utilizator, rezervări, administrare și asistență bazată pe inteligență artificială.",
        "Prin implementarea acestei aplicații am reușit să creez o platformă funcțională, orientată către utilizatorii care planifică ture montane și au nevoie de informații clare despre refugii, capacitate, dificultate, preț și disponibilitate. RefMontAI nu este doar o pagină de prezentare, ci un sistem interactiv în care utilizatorul poate naviga prin refugii, poate salva locuri favorite, poate realiza rezervări și poate primi recomandări prin intermediul asistentului AI.",
        "Unul dintre cele mai importante rezultate ale proiectului este organizarea informațiilor într-un mod accesibil și ușor de folosit. Cardurile de refugii, pagina de detalii și zona de rezervare formează un flux logic, de la descoperirea unui loc până la alegerea unei date și confirmarea rezervării. Această organizare este esențială pentru o aplicație care are scop practic și care trebuie să ajute utilizatorul să ia decizii rapide și informate.",
    ]:
        para(doc, text)

    add_bold_line(doc, "Provocări întâmpinate în dezvoltare")
    for text in [
        "Una dintre principalele provocări a fost integrarea armonioasă a tuturor componentelor aplicației. Proiectul include pagini publice, pagini protejate, rute API, bază de date SQLite, validări server-side, upload de imagini, notificări și un chat AI. Coordonarea acestor elemente a necesitat o structură clară și o separare bună între interfață, logica de business și persistența datelor.",
        "O altă provocare importantă a fost gestionarea rezervărilor și a disponibilității. Pentru că fiecare refugiu are o capacitate limitată, aplicația trebuie să verifice locurile deja rezervate pentru o anumită dată și să prevină depășirea capacității. Această logică a demonstrat importanța validării pe server și a tratării corecte a datelor introduse de utilizator.",
        "Integrarea asistentului AI a adăugat un nivel suplimentar de complexitate. Asistentul nu trebuia să răspundă ca un chatbot general, ci ca un ghid specializat pe refugii, ture montane și vreme. Pentru acest lucru au fost definite reguli de domeniu și instrumente interne care folosesc datele reale ale aplicației.",
    ]:
        para(doc, text)

    add_bold_line(doc, "Tehnologii și competențe dezvoltate")
    for text in [
        "Proiectul mi-a permis să aprofundez lucrul cu Next.js, React și TypeScript. Structura App Router a fost folosită pentru pagini și API routes, iar componentele React au ajutat la împărțirea interfeței în blocuri reutilizabile. TypeScript a contribuit la claritatea codului prin definirea tipurilor pentru utilizatori, rezervări, refugii și notificări.",
        "Tailwind CSS și shadcn/ui au fost importante pentru realizarea unei interfețe moderne și responsive. Prin folosirea claselor utilitare și a variabilelor CSS, aplicația păstrează o identitate vizuală unitară. Această abordare m-a ajutat să înțeleg mai bine rolul unui design system în dezvoltarea unei aplicații web coerente.",
        "Lucrul cu SQLite și better-sqlite3 mi-a dezvoltat competențele privind proiectarea unei baze de date relaționale. Tabelele pentru utilizatori, sesiuni, rezervări, favorite, cereri de gazdă și notificări au fost gândite pentru a susține fluxurile principale ale aplicației și pentru a păstra integritatea datelor.",
        "Integrarea cu servicii externe, precum OpenAI și Open-Meteo, a evidențiat rolul API-urilor în aplicațiile moderne. Prin aceste servicii, RefMontAI poate oferi recomandări conversaționale și informații meteo, depășind limitele unui simplu catalog static de refugii.",
    ]:
        para(doc, text)

    add_bold_line(doc, "Securitate și experiența utilizatorului")
    for text in [
        "Securitatea a fost o preocupare constantă pe parcursul dezvoltării. Parolele sunt protejate prin hash cu bcryptjs, sesiunile sunt salvate prin token-uri securizate, iar cookie-ul de autentificare este configurat HTTP-only. În plus, rutele private verifică utilizatorul curent înainte de a permite acțiuni precum rezervarea, anularea sau modificarea contului.",
        "Experiența utilizatorului a fost avută în vedere prin organizarea clară a paginilor, prin carduri ușor de citit, prin mesaje de feedback și printr-un dashboard care centralizează activitatea contului. Asistentul AI adaugă o formă de interacțiune mai naturală, permițând utilizatorului să pună întrebări în limbaj obișnuit despre refugii, vreme și recomandări.",
    ]:
        para(doc, text)

    add_bold_line(doc, "Valoarea educațională și relevanța practică")
    for text in [
        "Acest proiect a fost mai mult decât o demonstrație tehnică. El a presupus parcurgerea etapelor specifice dezvoltării software: analiza cerințelor, alegerea tehnologiilor, proiectarea bazei de date, implementarea interfeței, construirea API-urilor și testarea fluxurilor principale. Prin aceste etape am înțeles mai bine cum se construiește o aplicație web completă.",
        "RefMontAI are și o relevanță practică, deoarece răspunde unei nevoi reale din zona turismului montan. Persoanele care planifică ture au nevoie de informații centralizate despre refugii, capacitate, disponibilitate și vreme. Chiar dacă proiectul are caracter educațional, ideea poate fi dezvoltată într-o platformă utilă pentru comunitățile montane.",
    ]:
        para(doc, text)

    add_bold_line(doc, "Direcții de dezvoltare viitoare")
    for text in [
        "Aplicația poate fi extinsă în viitor cu hărți interactive, integrare cu servicii Salvamont sau ANM, notificări prin email și un sistem de confirmare a rezervărilor. De asemenea, asistentul AI ar putea oferi recomandări mai avansate, precum sugestii de echipament în funcție de sezon, vreme și dificultatea traseului.",
        "Din punct de vedere tehnic, pentru o versiune de producție, SQLite ar putea fi înlocuit cu PostgreSQL, iar imaginile încărcate de utilizatori ar putea fi mutate într-un serviciu de stocare dedicat. Autentificarea ar putea fi extinsă cu furnizori externi, iar aplicația ar putea beneficia de teste automate și monitorizare.",
    ]:
        para(doc, text)

    for text in [
        "În concluzie, RefMontAI este un proiect complex și coerent, care îmbină partea de prezentare, interacțiunea utilizatorului, persistența datelor și inteligența artificială. Realizarea lui mi-a consolidat cunoștințele despre dezvoltarea web modernă și mi-a oferit încrederea necesară pentru abordarea unor proiecte mai ample în viitor.",
        "Prin această lucrare am demonstrat că pot concepe, implementa și documenta o aplicație web completă, folosind tehnologii actuale și respectând principii de organizare, securitate și scalabilitate. Cunoștințele dobândite reprezintă o bază solidă pentru dezvoltarea ulterioară în domeniul software.",
    ]:
        para(doc, text)

    doc.add_page_break()
    add_heading(doc, "Bibliografie", 1)
    sources = [
        "Next.js Documentation - https://nextjs.org/docs",
        "React Documentation - https://react.dev",
        "TypeScript Handbook - https://www.typescriptlang.org/docs/",
        "Tailwind CSS Documentation - https://tailwindcss.com/docs",
        "shadcn/ui Documentation - https://ui.shadcn.com",
        "Radix UI Documentation - https://www.radix-ui.com",
        "SQLite Documentation - https://www.sqlite.org/docs.html",
        "better-sqlite3 Package Documentation - https://github.com/WiseLibs/better-sqlite3",
        "Vercel AI SDK Documentation - https://ai-sdk.dev/docs",
        "OpenAI Platform Documentation - https://platform.openai.com/docs",
        "Open-Meteo API Documentation - https://open-meteo.com/en/docs",
        "MDN Web Docs, HTML/CSS/JavaScript - https://developer.mozilla.org",
    ]
    for src in sources:
        p = doc.add_paragraph()
        p.paragraph_format.first_line_indent = Cm(0)
        p.paragraph_format.left_indent = Cm(0.75)
        p.paragraph_format.first_line_indent = Cm(-0.75)
        p.add_run(src)


def build() -> None:
    BUILD.mkdir(parents=True, exist_ok=True)
    doc = Document()
    configure_styles(doc)
    configure_sections(doc)

    add_cover(doc)
    add_front_matter(doc)
    add_introduction(doc)
    add_chapter_one(doc)
    add_chapter_two(doc)
    add_conclusions_and_bibliography(doc)

    doc.core_properties.title = "Documentatie RefMontAI"
    doc.core_properties.subject = "Lucrare de licenta - proiect web RefMontAI"
    doc.core_properties.author = "RefMontAI"
    OUT.parent.mkdir(parents=True, exist_ok=True)
    doc.save(OUT)
    print(OUT)


if __name__ == "__main__":
    build()
