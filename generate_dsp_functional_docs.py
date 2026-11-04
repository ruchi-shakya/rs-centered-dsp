from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.enum.section import WD_SECTION_START
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_BREAK

OUT = "/Users/ruchi/Documents/dsp-revamp-structure/Apptomizer_DSP_Functional_Documentation.docx"


def set_margins(section):
    section.top_margin = Inches(0.7)
    section.bottom_margin = Inches(0.7)
    section.left_margin = Inches(0.7)
    section.right_margin = Inches(0.7)


def set_cell_shading(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:fill'), fill)
    tc_pr.append(shd)


def set_cell_text(cell, text, bold=False, size=10.5, color="1F2937"):
    cell.text = ""
    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    run = p.add_run(str(text))
    run.bold = bold
    run.font.name = "Calibri"
    run.font.size = Pt(size)
    run.font.color.rgb = RGBColor.from_string(color)
    cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.TOP


def style_table(table, widths=None):
    table.alignment = WD_TABLE_ALIGNMENT.LEFT
    table.autofit = False
    if widths:
        for row in table.rows:
            for idx, width in enumerate(widths):
                row.cells[idx].width = Inches(width)
                row.cells[idx].vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.TOP


def add_header_row(table, headers, widths=None):
    row = table.rows[0].cells
    for i, header in enumerate(headers):
        set_cell_text(row[i], header, bold=True, size=10.2, color="0F172A")
        set_cell_shading(row[i], "E8EEF5")
    if widths:
        for idx, width in enumerate(widths):
            row[idx].width = Inches(width)


def add_rows(table, rows, widths=None):
    for values in rows:
        cells = table.add_row().cells
        for i, value in enumerate(values):
            set_cell_text(cells[i], value, size=10)
            if widths:
                cells[i].width = Inches(widths[i])


def add_field_table(doc, rows, widths=(2.45, 4.85), title=None):
    if title:
        doc.add_heading(title, level=3)
    table = doc.add_table(rows=1, cols=2)
    table.style = "Table Grid"
    style_table(table, widths)
    add_header_row(table, ["Field", "Purpose"], widths)
    add_rows(table, rows, widths)
    doc.add_paragraph()


def add_bullets(doc, items, level=0):
    for item in items:
        p = doc.add_paragraph(style="List Bullet")
        if level:
            p.paragraph_format.left_indent = Inches(0.25 * level)
        run = p.add_run(item)
        run.font.name = "Calibri"
        run.font.size = Pt(10.5)


def add_note(doc, text):
    p = doc.add_paragraph()
    r = p.add_run(text)
    r.font.name = "Calibri"
    r.font.size = Pt(10.5)
    r.italic = True
    r.font.color.rgb = RGBColor.from_string("475569")


def add_module_heading(doc, title, overview):
    doc.add_heading(title, level=1)
    p = doc.add_paragraph()
    r = p.add_run(overview)
    r.font.name = "Calibri"
    r.font.size = Pt(10.7)


def add_subheading(doc, title, level=2):
    doc.add_heading(title, level=level)


def add_module_section(doc, title, overview, create_rows, create_validations, listing_columns, listing_actions):
    add_module_heading(doc, title, overview)
    add_subheading(doc, "Create Flow")
    add_field_table(doc, create_rows)
    if create_validations:
        add_subheading(doc, "Validations / Business Rules", level=3)
        add_bullets(doc, create_validations)
    add_subheading(doc, "Listing Page")
    add_field_table(doc, listing_columns, widths=(2.25, 5.05), title="Listing Columns")
    add_subheading(doc, "Listing Actions")
    add_bullets(doc, listing_actions)


def add_creative_type(doc, title, configure_sections, tracking_sections, preview_points):
    add_subheading(doc, title, level=2)
    doc.add_paragraph(f"{title} creative follows the current DSP builder flow and is documented section by section below.")
    add_subheading(doc, "Configure", level=3)
    for sub_title, rows, extra_notes in configure_sections:
        if sub_title:
            add_subheading(doc, sub_title, level=4)
        add_field_table(doc, rows)
        if extra_notes:
            for note in extra_notes:
                add_note(doc, note)
    add_subheading(doc, "Tracking Pixels & Macros", level=3)
    for sub_title, rows, extra_notes in tracking_sections:
        if sub_title:
            add_subheading(doc, sub_title, level=4)
        add_field_table(doc, rows)
        if extra_notes:
            for note in extra_notes:
                add_note(doc, note)
    add_subheading(doc, "Preview", level=3)
    add_bullets(doc, preview_points)


doc = Document()
for section in doc.sections:
    set_margins(section)

# Base font
styles = doc.styles
styles["Normal"].font.name = "Calibri"
styles["Normal"].font.size = Pt(11)

# Title
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("Apptomizer DSP Functional Documentation")
r.bold = True
r.font.size = Pt(18)
r.font.name = "Calibri"
r.font.color.rgb = RGBColor.from_string("0F172A")

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("Module-wise documentation of the current DSP implementation")
r.font.size = Pt(10.5)
r.font.name = "Calibri"
r.font.color.rgb = RGBColor.from_string("475569")

intro = (
    "This document describes the Apptomizer DSP exactly as it exists today. "
    "It covers the live modules available in the product and intentionally excludes planned or future capabilities unless they are explicitly noted."
)
doc.add_paragraph(intro)

add_subheading(doc, "Available Modules")
add_bullets(doc, [
    "Dashboard",
    "Advertisers",
    "Insertion Orders",
    "Creatives",
    "Campaigns",
    "Lists",
    "Audiences",
    "Inventory Partners",
    "Reports",
    "Scheduled Reports",
    "Accounting",
    "Users",
])

doc.add_page_break()

# Advertisers
add_module_section(
    doc,
    "Advertisers",
    "The Advertisers module stores advertiser-level accounts that are used to scope campaigns, insertion orders, creatives, and reporting views.",
    [
        ("Name", "Primary advertiser display name used throughout the DSP."),
        ("Domain", "Advertiser domain used for filtering, identity, and matching the advertiser profile."),
        ("Category", "Business category used to organize and classify the advertiser account."),
        ("Currency", "Default currency used for budgets, spend reporting, and monetary display."),
    ],
    [
        "Name, Domain, and Currency are validated before an advertiser can be saved.",
        "The listing page can be searched and filtered by advertiser attributes and status.",
    ],
    [
        ("ID", "Unique advertiser identifier."),
        ("Advertiser", "Advertiser name."),
        ("Category", "Advertiser category."),
        ("Currency", "Primary reporting currency."),
        ("Campaigns", "Number of campaigns linked to the advertiser."),
        ("Spend ($)", "Aggregated advertiser spend."),
        ("Created", "Creation date."),
        ("Explore", "Opens advertiser-linked campaign context."),
        ("Status", "Current advertiser state."),
        ("Action", "Row actions such as edit, pause, activate, or delete."),
    ],
    [
        "Create Advertiser.",
        "Edit existing advertiser accounts.",
        "Pause / Activate / Delete one or more advertisers.",
        "Search by advertiser name, ID, domain, category, or spend-related text.",
        "Filter by advertiser name and status.",
        "Change page size and navigate pagination.",
    ],
)

doc.add_page_break()

# Insertion Orders
add_module_section(
    doc,
    "Insertion Orders",
    "Insertion Orders group campaign delivery, budget, flighting, and performance expectations under a single IO record.",
    [
        ("Name", "Insertion Order name shown in the IO listing and linked campaign flows."),
        ("Advertiser", "Advertiser that owns the insertion order."),
        ("Start Date", "Start date of the IO flight."),
        ("End Date", "End date of the IO flight."),
        ("Total Budget", "Total spend limit for the IO."),
        ("Daily Budget", "Daily spend cap for the IO."),
        ("KPI Goals", "Optional KPI note used to record the IO’s target objective."),
    ],
    [
        "The form validates the required IO fields before the record can be created or updated.",
        "IO dates and budget values control downstream campaign planning and utilization reporting.",
    ],
    [
        ("ID", "Unique IO identifier."),
        ("IO Name", "Insertion Order name."),
        ("Advertiser", "Owning advertiser."),
        ("Campaigns", "Number of linked campaigns."),
        ("Dates", "Flight start and end dates."),
        ("Budget ($)", "Budget summary for the IO."),
        ("Impressions", "Recorded or planned impression total."),
        ("Clicks", "Recorded click total."),
        ("Utilization", "Budget utilization view."),
        ("Preview", "Quick detail preview."),
        ("Explore", "Opens linked campaign view."),
        ("Status", "Current IO state."),
        ("Action", "Row actions such as edit, pause, activate, or delete."),
    ],
    [
        "Create a new IO.",
        "Edit IO details.",
        "Pause / Activate / Delete one or more IOs.",
        "Preview an IO from the listing.",
        "Explore linked campaigns for the selected IO.",
        "Search by IO name, ID, advertiser, or budget-related text.",
        "Filter by advertiser and status.",
        "Use pagination and page-size controls.",
    ],
)

doc.add_page_break()

# Creatives
add_module_heading(doc, "Creatives", "The Creatives module supports multiple creative types with type-specific configure, tracking, and preview behavior.")
add_subheading(doc, "Create Flow")
add_note(doc, "Each creative type is built using the current DSP wizard and its own type-specific fields, validations, and preview behavior.")
add_subheading(doc, "Listing Page")
add_field_table(doc, [
    ("ID", "Unique creative identifier."),
    ("Creative Name", "Name shown in the creative inventory."),
    ("Advertiser", "Owning advertiser."),
    ("Campaign", "Linked campaign count or name."),
    ("Start - End", "Creative flight dates."),
    ("Dimension", "Creative size or format dimension."),
    ("Type", "Creative type such as Image, Native, HTML5, JS Tag, Video, or Audio."),
    ("Impressions", "Creative delivery impressions."),
    ("Click", "Creative click count."),
    ("CTR", "Click-through rate."),
    ("Analytics", "Analytics shortcut."),
    ("Status", "Current creative status."),
    ("Action", "Row actions such as edit, pause, activate, or delete."),
], widths=(2.2, 5.1), title="Listing Columns")
add_subheading(doc, "Listing Filters and Actions")
add_bullets(doc, [
    "Search by creative name, creative ID, or advertiser.",
    "Filter by advertiser, status, attachment state, and creative type where available.",
    "View analytics from the listing.",
    "Edit, pause, activate, or delete a creative.",
    "Use pagination and page-size controls to browse the inventory.",
])

# Image
add_creative_type(
    doc,
    "Image",
    [
        ("Creative Assets & Destination", [
            ("Advertiser", "Selects the advertiser that owns the image creative."),
            ("Creative Name", "Name assigned to each image asset."),
            ("Dimension", "Dimension for the selected image asset."),
            ("Image Upload", "Uploads the creative image file."),
            ("Click-through URL", "Destination landing page for the creative."),
        ], ["Create mode can support multiple image assets; each asset keeps its own creative name and dimension."]),
        ("Brand Safety Labels", [
            ("Brand Safety Labels", "Optional brand-safety categories used to control suitable inventory."),
        ], []),
    ],
    [
        ("Tracking Tags", [
            ("Impression Tracker", "Tracks ad impressions with URL or JS tag entries."),
            ("Click Tracker", "Tracks clicks with URL or JS tag entries."),
        ], []),
        ("Third-party Measurement Tags", [
            ("Measurement Vendor", "Selects a third-party verification vendor and its tag format."),
            ("Measurement Tag", "Vendor tag URL or JS snippet."),
        ], []),
    ],
    [
        "The preview renders the configured image creative, summary values, and tracking information.",
        "If a click-through URL is configured, the preview interaction uses that URL.",
    ],
)

# Native
add_creative_type(
    doc,
    "Native",
    [
        ("Creative Name & Format Template", [
            ("Creative Name", "Primary name for the native creative."),
            ("Format Template", "Selects the native layout template and its asset recommendations."),
        ], ["The native template controls which recommended assets are displayed and how the preview is rendered."]),
        ("Click-through URL", [
            ("Click-through URL", "Primary landing page used by the native creative."),
        ], []),
        ("Compliance", [
            ("Advertiser Domain (adomain)", "Advertiser domain used for compliance and native ad rendering."),
        ], []),
        ("Brand Safety Labels", [
            ("Brand Safety Labels", "Optional safety labels for the creative."),
        ], []),
        ("Recommended Assets", [
            ("Title", "Headline text for the native creative."),
            ("Sponsored / Brand Name", "Brand label shown as the sponsor line."),
            ("Main Image", "Primary hero image for the template."),
            ("Icon Image", "Small icon asset used by templates that support it."),
            ("Logo Image", "Brand logo asset used by templates that support it."),
            ("Description", "Primary body copy shown in the unit."),
            ("CTA", "Call-to-action label shown on the creative."),
        ], ["Template selection determines which recommended assets are shown first."]),
        ("Additional Data Assets", [
            ("Rating", "Optional rating value shown by supported templates."),
            ("Review / Like Count", "Optional social proof count."),
            ("Download Count", "Optional app or content download count."),
            ("Price", "Optional price value."),
            ("Sale Price", "Optional sale or promotional price."),
            ("Display URL", "Display URL shown in the ad."),
            ("Phone Number", "Optional phone contact field."),
            ("Address", "Optional location or store address."),
            ("Secondary Description", "Optional secondary body copy line."),
        ], []),
        ("Image Assets", [
            ("Main Image", "Primary native image asset with upload or URL input.") ,
            ("Icon Image", "Icon asset with upload or URL input."),
            ("Logo Image", "Logo asset with upload or URL input."),
        ], ["Each image asset supports independent upload or URL entry and shows helper information for the IAB native image type." ]),
        ("Video Assets", [
            ("Video URL", "Optional video asset URL used by native video templates."),
            ("Thumbnail / Poster Image", "Poster image used alongside native video content."),
        ], []),
        ("Native Video VAST", [
            ("Native Video VAST URL", "Optional VAST URL used for native video delivery."),
        ], []),
        ("Click URL & Link Object", [
            ("Destination Click URL", "Primary landing URL for the native ad."),
            ("Deep Link URL", "App or deep-link destination URL."),
            ("Fallback URL", "Fallback landing page used when a deep link cannot open."),
        ], []),
    ],
    [
        ("Tracking Tags", [
            ("Impression Tracker", "Impression tracking URL or JS tag values."),
            ("Click Tracker", "Click tracking URL or JS tag values."),
        ], []),
        ("Third-party Measurement Tags", [
            ("Measurement Vendor", "Third-party verification vendor selection."),
            ("Measurement Tag", "Vendor measurement URL or JS tag."),
        ], []),
    ],
    [
        "The native preview mirrors the selected template and only shows configured assets and values.",
        "The preview surface includes the ad rendering, a creative summary, and tracking summaries when data is present.",
    ],
)

# HTML5
add_creative_type(
    doc,
    "HTML5",
    [
        ("Creative Assets & Destination", [
            ("Advertiser", "Selects the advertiser that owns the HTML5 creative."),
            ("Creative Name", "Name shown for the HTML5 creative asset."),
            ("Dimension", "Creative size used for the HTML5 asset."),
            ("Upload HTML5 File", "Uploads the HTML5 ZIP or package."),
            ("Backup Image", "Fallback image used when HTML5 content cannot render."),
            ("Click-through URL", "Landing URL opened from the HTML5 creative."),
        ], []),
        ("Brand Safety Labels", [
            ("Brand Safety Labels", "Optional brand-safety tags for the HTML5 creative."),
        ], []),
    ],
    [
        ("Tracking Tags", [
            ("Impression Tracker", "Tracks impressions with URL or JS tag input."),
            ("Click Tracker", "Tracks clicks with URL or JS tag input."),
        ], []),
        ("Third-party Measurement Tags", [
            ("Measurement Vendor", "Third-party measurement vendor selection."),
            ("Measurement Tag", "Vendor tag URL or JS code."),
        ], []),
    ],
    [
        "The preview renders the HTML5 package or backup image and reflects the configured click-through target.",
        "Configured tracking and measurement fields are summarized in the preview if values exist.",
    ],
)

# JS Tag
add_creative_type(
    doc,
    "JavaScript",
    [
        ("Creative Assets & Destination", [
            ("Advertiser", "Selects the advertiser that owns the JS Tag creative."),
            ("JS Tag Block", "Each JS Tag block represents one independent creative asset."),
            ("Creative Name", "Editable name shown for the JS Tag asset."),
            ("Dimension", "Asset dimension associated with the JS Tag."),
            ("JS Tag", "The JavaScript snippet or tag code."),
        ], ["Users can add multiple independent JS Tag blocks and manage each one separately."]),
        ("Brand Safety Labels", [
            ("Brand Safety Labels", "Optional brand-safety tags for JS Tag creatives."),
        ], []),
    ],
    [
        ("Tracking Tags", [
            ("Impression Tracker", "Tracks impressions with URL or JS tag input."),
            ("Click Tracker", "Tracks clicks with URL or JS tag input."),
        ], []),
        ("Third-party Measurement Tags", [
            ("Measurement Vendor", "Third-party measurement vendor selection."),
            ("Measurement Tag", "Vendor tag URL or JS code."),
        ], []),
    ],
    [
        "The preview renders the JS output or the asset card representation used by the current creative setup.",
        "Preview summaries show only configured values.",
    ],
)

# Video
add_creative_type(
    doc,
    "Video",
    [
        ("Creative Assets & Destination", [
            ("Creative Source", "Selects Video File Upload, VAST Tag URL, or VAST XML Upload."),
            ("Upload / Source Input", "Uploads the file or captures the VAST URL/XML source."),
            ("Creative Name", "Name assigned to the video creative."),
            ("Dimension", "Detected or selected video dimension."),
            ("Auto-detected Metadata", "Read-only metadata populated from the uploaded file or parsed VAST response."),
            ("DSP Playback Rules & Bid Compliance", "Protocol, API framework, delay, linearity, and skip-related controls."),
            ("Companion Banner", "Optional companion banner settings used with video creative sources that support them."),
            ("Click-through URL", "Landing URL used by the video creative where applicable."),
            ("Compliance", "Advertiser domain and any active compliance fields."),
            ("Brand Safety Labels", "Optional brand-safety labels for the video creative."),
        ], []),
    ],
    [
        ("Tracking Tags", [
            ("Impression Tracker", "Tracks impressions with URL or JS tag input."),
            ("Click Tracker", "Tracks clicks with URL or JS tag input."),
        ], []),
        ("Video Event Tracking", [
            ("Start", "Tracks video start events."),
            ("First Quartile (25%)", "Tracks first-quartile completion."),
            ("Midpoint (50%)", "Tracks midpoint completion."),
            ("Third Quartile (75%)", "Tracks third-quartile completion."),
            ("Complete", "Tracks video completion."),
            ("Skip / Close", "Tracks skip or close interactions."),
            ("Mute / Unmute", "Tracks audio toggle events."),
            ("Error", "Tracks video playback errors."),
        ], []),
        ("Third-party Measurement Tags", [
            ("Measurement Vendor", "Third-party measurement vendor selection."),
            ("Measurement Tag", "Vendor tag URL or JS code."),
        ], []),
    ],
    [
        "The preview renders an inline video player for uploaded video assets or a VAST preview for URL-based sources.",
        "Only configured metadata and sections are shown in the preview summary.",
    ],
)

# Audio
add_creative_type(
    doc,
    "Audio",
    [
        ("Creative Assets & Destination", [
            ("Creative Source", "Selects Audio Upload, Audio File URL / Audio VAST XML URL, or VAST Audio XML."),
            ("Upload / Source Input", "Uploads the audio file or captures the audio URL/XML source."),
            ("Creative Name", "Name assigned to the audio creative."),
            ("Dimension", "Detected or related audio sizing metadata where available."),
            ("Auto-detected Metadata", "Read-only metadata populated from the uploaded file or parsed VAST response."),
            ("Click-through URL", "Landing URL used by the audio creative where applicable."),
            ("Compliance", "Advertiser domain and any active compliance fields."),
            ("Brand Safety Labels", "Optional brand-safety labels for the audio creative."),
        ], []),
    ],
    [
        ("Tracking Tags", [
            ("Impression Tracker", "Tracks impressions with URL or JS tag input."),
            ("Click Tracker", "Tracks clicks with URL or JS tag input."),
        ], []),
        ("Audio Event Tracking", [
            ("Start", "Tracks audio start events."),
            ("First Quartile (25%)", "Tracks first-quartile completion."),
            ("Midpoint (50%)", "Tracks midpoint completion."),
            ("Third Quartile (75%)", "Tracks third-quartile completion."),
            ("Complete", "Tracks audio completion."),
            ("Mute / Unmute", "Tracks audio toggle events."),
            ("Pause / Resume", "Tracks pause and resume interactions."),
            ("Skip / Close", "Tracks skip or close interactions."),
            ("Error", "Tracks audio playback errors."),
        ], []),
        ("Third-party Measurement Tags", [
            ("Measurement Vendor", "Third-party measurement vendor selection."),
            ("Measurement Tag", "Vendor tag URL or JS code."),
        ], []),
    ],
    [
        "The preview renders an inline audio experience where configured and shows the current summary values.",
        "Only configured metadata and sections are shown in the preview summary.",
    ],
)


doc.add_page_break()

# Campaigns
add_module_heading(doc, "Campaigns", "Campaigns combine core configuration, targeting, creatives, and preview in a multi-tab builder flow.")
add_subheading(doc, "Core Settings")
add_field_table(doc, [
    ("Advertiser", "Selects the advertiser that owns the campaign."),
    ("Insertion Order", "Links the campaign to an IO."),
    ("Campaign Name", "Primary campaign name."),
    ("Campaign Tag", "Optional internal campaign tag."),
    ("Start Date", "Campaign flight start date."),
    ("End Date", "Campaign flight end date."),
    ("Timezone", "Timezone used for scheduling and reporting."),
    ("Bidding Strategy", "Selects the active pricing model."),
    ("Bid Value", "The value entered for the currently selected pricing model."),
    ("Total Budget", "Total campaign spend cap."),
    ("Daily Budget", "Daily spend cap."),
    ("Impression Total Cap", "Total impression limit."),
    ("Impression Daily Cap", "Daily impression limit."),
    ("Pacing", "Controls delivery speed against budget."),
    ("Frequency Cap", "Controls how often a user can see the campaign."),
    ("Schedule / Dayparting", "Controls days and hours when the campaign can run."),
    ("Supply / SSP Mapping", "Selects the supply partners and optional daily partner budgets."),
], widths=(2.35, 4.95))
add_subheading(doc, "Bidding Strategy")
add_bullets(doc, [
    "Smart CPM — optimization-led bidding that adjusts dynamically within the campaign rules.",
    "CPM — cost per thousand impressions.",
    "CPC — cost per click.",
    "CPA — cost per acquisition/action.",
    "CPCV — cost per completed view.",
])
add_subheading(doc, "Targeting")
add_field_table(doc, [
    ("Platform, Creative Type, and Medium", "Selects platform targeting, creative type, and medium values."),
    ("Audio / Video Delivery Configuration", "Controls delivery behavior for audio and video creatives using start delay, placement type, reward type, skippability, and playback method."),
    ("OS & Versions", "Targets supported operating systems and versions."),
    ("Device Brands & Device Targeting Parameters", "Targets device brands and related brand-level pricing or model parameters."),
    ("Connection / Browser / Ad Position", "Targets connection, browser, and ad position values."),
    ("Carrier / IAB Categories / Language / Location", "Targets carrier, IAB categories, language, and location using whitelist and blacklist lists."),
    ("Hyperlocal Targeting", "Targets place-based or coordinate-based geo locations with radius controls."),
], widths=(2.35, 4.95))
add_subheading(doc, "Optimization")
add_note(doc, "Optimization will be covered in Phase 2.")
add_subheading(doc, "Creative Mapping")
add_bullets(doc, [
    "Creatives are listed based on the advertiser selected in Core Settings.",
    "Users can attach or detach creatives from the campaign.",
    "Add All Creatives and Remove All Creatives options are available.",
    "The UI displays the number of attached creatives.",
])
add_subheading(doc, "Inventory Partner & Deal Mapping")
add_field_table(doc, [
    ("Inventory Partner", "Selects the supply partner used for the deal mapping row."),
    ("Deal Type", "Selects the deal type such as PD, PG, or PMP."),
    ("Deal ID", "The identifier supplied by the inventory partner or exchange."),
    ("Deal Floor Price", "Minimum floor price for the selected deal."),
], widths=(2.35, 4.95))
add_subheading(doc, "Campaign Listing")
add_field_table(doc, [
    ("ID", "Unique campaign identifier."),
    ("Campaign", "Campaign name."),
    ("Advertiser", "Owning advertiser."),
    ("Creative", "Number of creatives attached to the campaign."),
    ("Start - End", "Campaign flight dates."),
    ("Budget ($)", "Budget summary."),
    ("Pacing", "Current pacing state."),
    ("Spend ($)", "Spend to date."),
    ("Win%", "Win rate percentage."),
    ("Impressions", "Delivery impressions."),
    ("Clicks", "Delivery clicks."),
    ("CTR", "Click-through rate."),
    ("eCPM", "Effective CPM."),
    ("CPC", "Cost per click."),
    ("Analytics", "Analytics shortcut."),
    ("Status", "Current campaign status."),
    ("Actions", "Row actions such as edit, pause, activate, or delete."),
], widths=(2.2, 5.1), title="Columns")
add_bullets(doc, [
    "Search campaigns and filter by advertiser, supply partner, date range, and status.",
    "Use column controls where available to customize the listing view.",
    "Bulk actions support pause, activate, and delete.",
    "Row actions support edit, status updates, delete, and analytics navigation.",
])

# Inventory Partners
add_module_heading(doc, "Inventory Partners", "Inventory Partners store supply-side onboarding data, technical integration settings, and compliance details used across the DSP.")
add_subheading(doc, "Create Flow")
add_field_table(doc, [
    ("Partner Profile", "Captures partner identity and contact information."),
    ("Supply & Deal Support", "Captures supported supply environments and deal capabilities."),
    ("Partner Type & Billing Model", "Captures business model, billing, and commercial terms."),
    ("Technical Integration", "Captures protocol, QPS, seat, and timeout settings."),
    ("Supply Chain Transparency & Compliance", "Captures ads.txt, app-ads.txt, sellers.json, and schain details."),
    ("Operational", "Captures operational notes and contract documents."),
], widths=(2.5, 4.8))
add_subheading(doc, "Partner Profile Fields")
add_field_table(doc, [
    ("Partner Name", "Display name for the inventory partner."),
    ("Legal Entity Name", "Registered legal entity name used for contracts and billing."),
    ("Account Manager", "Primary commercial contact at the partner."),
    ("Business Email", "Primary business contact email."),
    ("Technical Contact Email", "Technical integration contact email."),
    ("Supported Regions", "Regions where the partner is active or supported."),
], widths=(2.5, 4.8))
add_subheading(doc, "Supply & Deal Support Fields")
add_field_table(doc, [
    ("Inventory Environments", "Environment types supported by the partner, such as web, app, CTV, and other channels."),
    ("Creative Formats / Placement Supported", "Creative and placement combinations supported by the partner."),
    ("Deal Types Supported", "Supported deal types such as PD, PG, and PMP."),
    ("Creative Behaviours Supported", "Creative behavior or delivery behavior supported by the partner."),
    ("Billing Signals", "Commercial or billing signal configuration used by the partner setup."),
], widths=(2.5, 4.8))
add_subheading(doc, "Partner Type & Billing Model Fields")
add_field_table(doc, [
    ("Partner Type", "Classifies the partner account type."),
    ("Billing Model", "Selects the commercial billing structure."),
    ("Revenue Share Terms", "Revenue split and commercial sharing inputs for the selected model."),
    ("Net Revenue Terms", "Net revenue inputs used when the partner is billed on a net basis."),
    ("Gross Revenue Terms", "Gross revenue inputs used when the partner is billed on a gross basis."),
    ("Fixed CPM Terms", "Fixed CPM commercial inputs for CPM-based billing models."),
    ("Hybrid Terms", "Mixed commercial inputs used for hybrid billing structures."),
    ("Managed Service Fee Terms", "Service-fee based commercial inputs used for managed-service setups."),
], widths=(2.5, 4.8))
add_subheading(doc, "Technical Integration Fields")
add_field_table(doc, [
    ("OpenRTB Protocol Version", "OpenRTB version supported by the partner."),
    ("Seat ID", "Seat identifier used by the partner exchange or connection."),
    ("QPS Limit (Queries per Second)", "Maximum query rate supported by the partner."),
    ("Daily QPS Limit (Queries per Second)", "Daily query limit supported by the partner."),
    ("Timeout Limit (ms)", "Request timeout threshold used for partner connectivity."),
], widths=(2.5, 4.8))
add_subheading(doc, "Supply Chain Transparency & Compliance Fields")
add_field_table(doc, [
    ("ads.txt", "ads.txt URL for the partner."),
    ("app-ads.txt", "app-ads.txt URL for the partner."),
    ("sellers.json", "sellers.json URL for the partner."),
    ("Supply Chain object", "Schain / supply-chain disclosure information."),
], widths=(2.5, 4.8))
add_subheading(doc, "Operational Fields")
add_field_table(doc, [
    ("Operational Notes", "Internal operational notes for the partner."),
    ("Contract Documents", "Uploaded contract or supporting documents."),
], widths=(2.5, 4.8))
add_subheading(doc, "Listing Page")
add_field_table(doc, [
    ("ID", "Unique inventory partner identifier."),
    ("Partner Name", "Inventory partner name."),
    ("Partner Type", "Partner classification."),
    ("Protocol", "Supported protocol version."),
    ("QPS Limit", "Partner query rate limit."),
    ("Billing Model", "Commercial billing model."),
    ("Currency", "Billing currency."),
    ("Email", "Primary contact email."),
    ("Status", "Current partner status."),
    ("Actions", "Row actions such as edit, pause, activate, or delete."),
], widths=(2.25, 5.05), title="Columns")
add_bullets(doc, [
    "Search and filter inventory partners by name, type, and status.",
    "Use bulk actions to pause, activate, or delete selected partners.",
    "Edit a partner directly from the listing.",
    "Export CSV and pagination controls are available in the listing view.",
])

# Later modules
add_module_heading(doc, "Modules to be Added Later", "These modules are part of the current DSP, but their detailed functional documentation will be published separately.")
add_field_table(doc, [
    ("Dashboard", "Documentation will be provided later."),
    ("Reports", "Documentation will be provided after the reporting module is finalized."),
    ("Scheduled Reports", "Documentation will be provided after the reporting module is finalized."),
    ("Accounting", "Documentation will be provided later."),
    ("Users", "Documentation will be provided later."),
], widths=(2.4, 4.9))

add_subheading(doc, "Phase 2 Modules")
add_bullets(doc, [
    "Lists — This module will be covered in Phase 2.",
    "Audiences — This module will be covered in Phase 2.",
])

# Footer note
add_note(doc, "This documentation reflects the current DSP implementation and is intended to be updated only when the product itself changes.")

doc.save(OUT)
print(OUT)
