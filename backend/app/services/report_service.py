"""
Report generation service: CSV and PDF report exports.
"""

import io
import csv
import json
from typing import List
from datetime import datetime
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, HRFlowable
from reportlab.lib.enums import TA_CENTER, TA_LEFT


def generate_csv_report(records: List[dict]) -> bytes:
    """Generate a CSV file from prediction history records."""
    output = io.StringIO()
    if not records:
        output.write("No records found.\n")
        return output.getvalue().encode()

    fieldnames = [
        "id", "created_at", "prediction", "confidence",
        "fraud_probability", "risk_level", "amount",
        "transaction_time", "model_used", "is_batch", "batch_id"
    ]
    writer = csv.DictWriter(output, fieldnames=fieldnames, extrasaction="ignore")
    writer.writeheader()
    for record in records:
        row = {k: v for k, v in record.items() if k in fieldnames}
        # Format datetime
        if "created_at" in row and hasattr(row["created_at"], "isoformat"):
            row["created_at"] = row["created_at"].isoformat()
        writer.writerow(row)

    return output.getvalue().encode()


def generate_pdf_report(records: List[dict], stats: dict) -> bytes:
    """Generate a professional PDF report."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer, pagesize=A4,
        rightMargin=0.5 * inch, leftMargin=0.5 * inch,
        topMargin=0.75 * inch, bottomMargin=0.75 * inch
    )

    styles = getSampleStyleSheet()
    story = []

    # Title
    title_style = ParagraphStyle(
        "CustomTitle",
        parent=styles["Title"],
        fontSize=24,
        textColor=colors.HexColor("#1e40af"),
        spaceAfter=6,
    )
    subtitle_style = ParagraphStyle(
        "Subtitle",
        parent=styles["Normal"],
        fontSize=11,
        textColor=colors.HexColor("#6b7280"),
        spaceAfter=20,
        alignment=TA_CENTER,
    )

    story.append(Paragraph("🛡️ Credit Card Fraud Detection Report", title_style))
    story.append(Paragraph(
        f"Generated: {datetime.utcnow().strftime('%Y-%m-%d %H:%M UTC')}",
        subtitle_style
    ))
    story.append(HRFlowable(width="100%", thickness=2, color=colors.HexColor("#3b82f6")))
    story.append(Spacer(1, 0.2 * inch))

    # Summary statistics
    story.append(Paragraph("📊 Summary Statistics", styles["Heading2"]))
    summary_data = [
        ["Metric", "Value"],
        ["Total Predictions", str(stats.get("total_predictions", 0))],
        ["Fraud Detected", str(stats.get("total_fraud", 0))],
        ["Legitimate Transactions", str(stats.get("total_legitimate", 0))],
        ["Fraud Percentage", f"{stats.get('fraud_percentage', 0):.2f}%"],
        ["Average Confidence", f"{stats.get('avg_confidence', 0):.2f}%"],
        ["Best Model", stats.get("model_name", "N/A")],
    ]
    summary_table = Table(summary_data, colWidths=[3 * inch, 3 * inch])
    summary_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1e40af")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 10),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.HexColor("#f8fafc"), colors.white]),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#e2e8f0")),
        ("ALIGN", (0, 0), (-1, -1), "CENTER"),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
    ]))
    story.append(summary_table)
    story.append(Spacer(1, 0.3 * inch))

    # Recent predictions table
    story.append(Paragraph("📋 Recent Predictions (Last 50)", styles["Heading2"]))
    table_data = [["#", "Time", "Amount ($)", "Prediction", "Confidence", "Risk", "Model"]]
    for i, rec in enumerate(records[:50], 1):
        created_at = rec.get("created_at", "")
        if hasattr(created_at, "strftime"):
            created_at = created_at.strftime("%m/%d %H:%M")
        elif isinstance(created_at, str):
            created_at = created_at[:16]
        table_data.append([
            str(i),
            str(created_at),
            f"${rec.get('amount', 0):.2f}",
            rec.get("prediction", ""),
            f"{rec.get('confidence', 0):.1f}%",
            rec.get("risk_level", ""),
            rec.get("model_used", "")[:15],
        ])

    col_widths = [0.4 * inch, 1.1 * inch, 1.1 * inch, 1.1 * inch, 1.0 * inch, 0.9 * inch, 1.4 * inch]
    pred_table = Table(table_data, colWidths=col_widths, repeatRows=1)
    pred_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1e40af")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 8),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.HexColor("#fef2f2"), colors.white]),
        ("GRID", (0, 0), (-1, -1), 0.3, colors.HexColor("#e2e8f0")),
        ("ALIGN", (0, 0), (-1, -1), "CENTER"),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    story.append(pred_table)

    doc.build(story)
    return buffer.getvalue()
