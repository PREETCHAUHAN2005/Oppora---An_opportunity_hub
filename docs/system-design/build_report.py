"""Build Oppora's submission PDF from reviewed source-backed report content."""
from pathlib import Path
from html import escape
import json
import math

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    PageBreak, ListFlowable, ListItem, KeepInFrame, BaseDocTemplate, Frame, PageTemplate
)
from reportlab.graphics.shapes import Drawing, Rect, Line, String, Polygon
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[2]
CONTENT = json.loads((Path(__file__).parent / "content.json").read_text(encoding="utf-8"))
OUTPUT = ROOT / "docs" / "Oppora_System_Design.pdf"
W = A4[0] - 36 * mm
GREEN = colors.HexColor("#173B30")
PALE = colors.HexColor("#EAEFE8")
EDGE = colors.HexColor("#D9D9D9")
INK = colors.HexColor("#18251F")
GRAY = colors.HexColor("#56605A")

def label(d, x, y, text, size=8.4, bold=False, align="middle"):
    d.add(String(x, y, text, fontName="Helvetica-Bold" if bold else "Helvetica",
                 fontSize=size, fillColor=INK, textAnchor=align))

def box(d, x, y, w, height, text, dark=False):
    d.add(Rect(x, y, w, height, rx=4, ry=4,
               fillColor=GREEN if dark else PALE, strokeColor=GREEN, strokeWidth=0.8))
    lines = text.split("\n")
    leading = 11.5
    start = y + height / 2 + (len(lines)-1) * leading / 2 - 3
    for i, line in enumerate(lines):
        font = "Helvetica-Bold" if i == 0 else "Helvetica"
        if stringWidth(line, font, 9) > w - 12:
            raise ValueError(f"Diagram text does not fit: {line}")
        d.add(String(x+w/2, start-i*leading, line, fontName=font, fontSize=9,
                     textAnchor="middle", fillColor=colors.white if dark else INK))

def arrow(d, x1, y1, x2, y2, text=None, dx=0, dy=6):
    d.add(Line(x1, y1, x2, y2, strokeColor=GRAY, strokeWidth=1))
    angle = math.atan2(y2-y1, x2-x1)
    size = 5.3
    d.add(Polygon([
        x2, y2,
        x2-size*math.cos(angle-math.pi/7), y2-size*math.sin(angle-math.pi/7),
        x2-size*math.cos(angle+math.pi/7), y2-size*math.sin(angle+math.pi/7)
    ], fillColor=GRAY, strokeColor=GRAY))
    if text:
        x, y = (x1+x2)/2+dx, (y1+y2)/2+dy
        tw = stringWidth(text, "Helvetica", 8.1)
        d.add(Rect(x-tw/2-3, y-2, tw+6, 11,
                   fillColor=colors.white, strokeColor=None))
        label(d, x, y, text, 8.1)

def diamond(d, cx, cy, width, height, text):
    d.add(Polygon([cx,cy+height/2,cx+width/2,cy,cx,cy-height/2,cx-width/2,cy],
                  fillColor=colors.white, strokeColor=GREEN, strokeWidth=1))
    lines = text.split("\n")
    for i, line in enumerate(lines):
        label(d, cx, cy+(len(lines)-1)*5-i*10-3, line, 8.5, True)

def architecture():
    d=Drawing(W, 285)
    box(d,20,235,185,40,"Render Static Site\nHTML CSS JavaScript",True)
    box(d,295,235,175,40,"Bundled catalogue\nopportunities.json")
    box(d,150,165,195,40,"Browser UI\nReact Router and pages")
    box(d,15,85,205,44,"AuthContext\nProfiles and demo sessions")
    box(d,270,85,205,44,"OpportunityContext\nBookmarks tracker and deadlines")
    box(d,150,5,195,44,"Browser storage\nlocalStorage and sessionStorage",True)
    arrow(d,112,235,200,205,"HTTPS",dy=2)
    arrow(d,382,235,382,129,"load",dx=18,dy=0)
    arrow(d,150,178,120,129)
    arrow(d,345,178,372,129)
    arrow(d,220,107,270,107,"profile",dy=7)
    arrow(d,115,85,200,49,"profiles and sessions",dx=-6,dy=3)
    arrow(d,375,85,295,49,"workspace",dx=6,dy=3)
    return d

def data_model():
    d=Drawing(W, 185)
    box(d,15,115,155,55,"Student profile\nemail and preferences")
    box(d,320,115,155,55,"Application record\noppId stage notes history[]")
    box(d,15,10,155,55,"Saved ID array\nopportunity IDs")
    box(d,320,10,155,55,"Opportunity catalogue\nid and listing fields")
    arrow(d,170,143,320,143,"email namespace")
    arrow(d,92,115,92,65,"owns",dx=18,dy=-2)
    arrow(d,397,115,397,65,"oppId",dx=20,dy=-2)
    arrow(d,170,38,320,38,"references IDs")
    return d

def login():
    d=Drawing(W, 225)
    names=["Student","Login form","AuthContext","Browser storage"]
    xs=[62,185,308,431]
    for x,name in zip(xs,names):
        box(d,x-52,192,104,30,name)
        d.add(Line(x,18,x,192,strokeColor=EDGE,strokeWidth=0.8,
                   strokeDashArray=[3,3]))
    arrow(d,62,173,185,173,"Enter credentials")
    arrow(d,185,144,308,144,"Validate and login")
    arrow(d,308,115,431,115,"Read or seed profile")
    arrow(d,308,86,431,86,"Save session")
    arrow(d,308,57,185,57,"Return success")
    arrow(d,185,28,62,28,"Open workspace")
    return d

def tracker():
    d=Drawing(W,149)
    box(d,145,109,200,34,"Move a tracked application",True)
    box(d,5,56,225,38,"Replace current stage\non the existing record")
    box(d,265,56,225,38,"Append stage date and action\nto the record's history")
    box(d,145,1,200,36,"Persist the application array\nRefresh derived dashboard totals",True)
    arrow(d,195,109,117,94)
    arrow(d,295,109,377,94)
    arrow(d,117,56,195,37)
    arrow(d,377,56,295,37)
    return d

def discovery():
    d=Drawing(W,171)
    box(d,145,135,200,30,"Catalogue and URL filters",True)
    box(d,145,90,200,30,"Filter then sort records")
    diamond(d,245,61,100,34,"Any results?")
    box(d,15,0,200,32,"Show cards and result count")
    box(d,280,0,200,32,"Show empty state and reset")
    arrow(d,245,135,245,120)
    arrow(d,245,90,245,78)
    arrow(d,195,61,115,32,"Yes",dy=3)
    arrow(d,295,61,380,32,"No",dy=3)
    return d

def recommendation():
    d=Drawing(W,181)
    box(d,155,145,180,30,"Student profile and listing",True)
    diamond(d,245,106,140,44,"Known eligibility\nconflict?")
    box(d,10,40,190,36,"Score zero\nExclude from recommendations")
    box(d,285,40,200,36,"Compute weighted score\nKeep eligible positive matches")
    box(d,285,0,200,28,"Sort and return top matches",True)
    arrow(d,245,145,245,128)
    arrow(d,175,106,105,76,"Yes",dx=-7,dy=3)
    arrow(d,315,106,385,76,"No",dx=7,dy=3)
    arrow(d,385,40,385,28)
    return d

def deployment():
    d=Drawing(W,197)
    box(d,155,155,180,34,"GitHub main branch",True)
    box(d,10,88,200,42,"GitHub Actions validation\nTests lint and production build")
    box(d,280,88,200,42,"Render build\nnpm ci and Vite build")
    box(d,280,18,200,42,"Render static hosting\ndist assets and SPA rewrite",True)
    box(d,10,18,200,42,"Student browser\nReact and local workspace")
    arrow(d,195,155,110,130)
    arrow(d,295,155,380,130)
    arrow(d,380,88,380,60)
    arrow(d,280,39,210,39,"HTTPS",dy=7)
    return d

DIAGRAMS={name:globals()[name] for name in [
    "architecture","data_model","login","tracker","discovery",
    "recommendation","deployment"
]}

styles=getSampleStyleSheet()
styles.add(ParagraphStyle("DocTitle",fontName="Helvetica-Bold",fontSize=25,
                         leading=30,textColor=colors.black,spaceAfter=9))
styles.add(ParagraphStyle("DocSubtitle",fontName="Helvetica",fontSize=12,
                         leading=17,textColor=colors.black,spaceAfter=8))
styles.add(ParagraphStyle("Institution",fontName="Helvetica-Bold",fontSize=11,
                         leading=15,textColor=colors.black,spaceAfter=12))
styles.add(ParagraphStyle("SectionTitle",fontName="Helvetica-Bold",fontSize=17,
                         leading=22,textColor=colors.black,spaceAfter=12,
                         keepWithNext=True))
styles.add(ParagraphStyle("Subhead",fontName="Helvetica-Bold",fontSize=11.1,
                         leading=15,textColor=colors.black,spaceBefore=7,
                         spaceAfter=5,keepWithNext=True))
styles.add(ParagraphStyle("Text",fontName="Helvetica",fontSize=10,
                         leading=14.1,textColor=INK,spaceAfter=7,
                         splitLongWords=True))
styles.add(ParagraphStyle("Cell",parent=styles["Text"],fontSize=9,
                         leading=12,spaceAfter=0))
styles.add(ParagraphStyle("HeadCell",parent=styles["Cell"],
                         fontName="Helvetica-Bold",textColor=colors.white))
styles.add(ParagraphStyle("Caption",fontName="Helvetica",fontSize=8.5,
                         leading=11,textColor=GRAY,spaceBefore=4,spaceAfter=9))
styles.add(ParagraphStyle("Reference",fontName="Helvetica",fontSize=9.2,
                         leading=13,textColor=INK,spaceAfter=5))
styles.add(ParagraphStyle("Small",fontName="Helvetica",fontSize=8.7,
                         leading=12,textColor=GRAY,spaceAfter=8))

def para(text,style="Text"):
    return Paragraph(escape(text),styles[style])

def make_table(block):
    headers=[para(v,"HeadCell") for v in block["headers"]]
    rows=[[para(v,"Cell") for v in row] for row in block["rows"]]
    widths=[W*v for v in block["widths"]]
    t=Table([headers]+rows,colWidths=widths,repeatRows=1,hAlign="LEFT")
    commands=[
        ("BACKGROUND",(0,0),(-1,0),colors.HexColor("#333D37")),
        ("GRID",(0,0),(-1,-1),0.5,EDGE),
        ("VALIGN",(0,0),(-1,-1),"MIDDLE"),
        ("LEFTPADDING",(0,0),(-1,-1),7),
        ("RIGHTPADDING",(0,0),(-1,-1),7),
        ("TOPPADDING",(0,0),(-1,-1),6),
        ("BOTTOMPADDING",(0,0),(-1,-1),6)
    ]
    for i in range(1,len(rows)+1):
        commands.append(("BACKGROUND",(0,i),(-1,i),
                         colors.white if i%2 else colors.HexColor("#F3F5F3")))
    t.setStyle(TableStyle(commands))
    return t

story=[]
for index,page in enumerate(CONTENT["pages"]):
    if index:
        story.append(PageBreak())
    else:
        story.extend([
            para(CONTENT["institution"],"Institution"),
            para(CONTENT["title"],"DocTitle"),
            para(CONTENT["subtitle"],"DocSubtitle"),
            para(CONTENT["team"]+" | "+CONTENT["author"]+" | "+CONTENT["section"],"Small"),
            Spacer(1,10)
        ])
    story.append(para(page["title"],"SectionTitle"))
    for block in page["blocks"]:
        kind=block["type"]
        if kind=="p":
            story.append(para(block["text"]))
        elif kind=="h2":
            story.append(para(block["text"],"Subhead"))
        elif kind=="table":
            story.extend([make_table(block),Spacer(1,9)])
        elif kind=="list":
            story.append(ListFlowable(
                [ListItem(para(item),leftIndent=12) for item in block["items"]],
                bulletType="bullet",leftIndent=12,bulletFontSize=7,
                bulletFontName="Helvetica",spaceAfter=5))
        elif kind=="diagram":
            story.extend([DIAGRAMS[block["name"]](),para(block["caption"],"Caption")])
        elif kind=="references":
            for num,(name,url) in enumerate(block["items"],1):
                if not url.startswith("https://"):
                    url=CONTENT["repository"]+"/blob/"+CONTENT["sourceCommit"]+"/"+url
                story.append(Paragraph(
                    f'{num}. <link href="{escape(url,quote=True)}" color="#173B30">'
                    f'{escape(name)}</link>',styles["Reference"]))
        else:
            raise ValueError("Unknown block type "+kind)

def decorate(canvas,doc):
    canvas.saveState()
    canvas.setFillColor(GRAY)
    canvas.setFont("Helvetica",8)
    if doc.page>1:
        canvas.drawString(18*mm,A4[1]-12*mm,
                          "ABESEC Ghaziabad | Full Stack Development")
        canvas.drawRightString(A4[0]-18*mm,A4[1]-12*mm,"Oppora System Design")
    canvas.drawString(18*mm,11*mm,"Preet Chauhan | CSE 22")
    canvas.drawRightString(A4[0]-18*mm,11*mm,
                          f"Page {doc.page} of {len(CONTENT['pages'])}")
    canvas.restoreState()

doc=BaseDocTemplate(str(OUTPUT),pagesize=A4,
    rightMargin=18*mm,leftMargin=18*mm,topMargin=20*mm,bottomMargin=18*mm,
    title=CONTENT["title"],author=CONTENT["author"],
    subject="FSD project system design for Oppora",creator="Oppora project documentation")
frame=Frame(doc.leftMargin,doc.bottomMargin,doc.width,doc.height,
            leftPadding=0,rightPadding=0,topPadding=0,bottomPadding=0,id="content")
doc.addPageTemplates(PageTemplate(id="Report",frames=[frame],onPage=decorate))
sections=[[]]
for flow in story:
    if isinstance(flow,PageBreak):
        sections.append([])
    else:
        sections[-1].append(flow)
page_frames=[KeepInFrame(doc.width,doc.height-1,items,mode="shrink",hAlign="LEFT")
             for items in sections]
story=[]
for idx,fr in enumerate(page_frames):
    if idx:
        story.append(PageBreak())
    story.append(fr)
doc.build(story)
for number,fr in enumerate(page_frames,1):
    scale=getattr(fr,"_scale",1)
    print(f"Section {number} layout scale: {scale:.3f}")
    if scale>1.15:
        raise AssertionError(f"Section {number} needs a less dense layout: {scale:.3f}")
reader=PdfReader(str(OUTPUT))
if len(reader.pages)!=len(CONTENT["pages"]):
    raise AssertionError(f"Expected {len(CONTENT['pages'])} pages; got {len(reader.pages)}")
text="\n".join(page.extract_text() or "" for page in reader.pages)
for phrase in ["ABESEC Ghaziabad","Preet Chauhan","Student profile",
               "OpportunityContext","OpporaDemo123!","95","Render Static Site"]:
    if phrase not in text:
        raise AssertionError("Missing PDF content: "+phrase)
print(f"Built {OUTPUT.name}: {len(reader.pages)} pages, {OUTPUT.stat().st_size} bytes")
print("Text and page count checks passed.")
