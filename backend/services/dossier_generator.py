import os
from typing import Dict, Any, List
from datetime import datetime

from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch

class DossierGenerator:
    """
    Generates a 100% valid, professional PDF evidence dossier for oil spill incidents.
    Uses ReportLab for pure-Python PDF generation without C-library dependencies.
    """
    def __init__(self, output_dir: str = "backend/data/dossiers"):
        self.output_dir = output_dir
        os.makedirs(self.output_dir, exist_ok=True)

    def generate_pdf(self, spill_data: Dict[str, Any], suspects: List[Dict[str, Any]], origin_data: Dict[str, Any]) -> str:
        filename = f"dossier_spill_{spill_data['id']}.pdf"
        file_path = os.path.join(self.output_dir, filename)

        doc = SimpleDocTemplate(
            file_path,
            pagesize=letter,
            rightMargin=36,
            leftMargin=36,
            topMargin=36,
            bottomMargin=36
        )

        styles = getSampleStyleSheet()

        # Custom Styles
        title_style = ParagraphStyle(
            'TitleStyle',
            parent=styles['Heading1'],
            fontName='Helvetica-Bold',
            fontSize=20,
            leading=24,
            textColor=colors.HexColor('#2B2140'),
            spaceAfter=6
        )

        subtitle_style = ParagraphStyle(
            'SubTitleStyle',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=10,
            leading=12,
            textColor=colors.HexColor('#666666'),
            spaceAfter=15
        )

        section_heading = ParagraphStyle(
            'SectionHeading',
            parent=styles['Heading2'],
            fontName='Helvetica-Bold',
            fontSize=12,
            leading=16,
            textColor=colors.HexColor('#4A2A9E'),
            spaceBefore=12,
            spaceAfter=6
        )

        body_style = ParagraphStyle(
            'BodyTextCustom',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=9,
            leading=12,
            textColor=colors.HexColor('#333333')
        )

        cell_header_style = ParagraphStyle(
            'CellHeader',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=9,
            leading=11,
            textColor=colors.white
        )

        elements = []

        # Header Title Block
        elements.append(Paragraph("OIL SPILL DETECTIVE — OFFICIAL EVIDENCE DOSSIER", title_style))
        elements.append(Paragraph(f"Generated on {datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S UTC')} | Maritime Intelligence Authority", subtitle_style))
        elements.append(HRFlowable(width="100%", thickness=2, color=colors.HexColor('#8257E5'), spaceAfter=15))

        # 1. Incident Overview Section
        elements.append(Paragraph("1. Incident Overview & SAR Telemetry", section_heading))
        
        inc_data = [
            [Paragraph("<b>Incident Identifier:</b>", body_style), Paragraph(f"#{spill_data.get('id')}", body_style),
             Paragraph("<b>Detection Time:</b>", body_style), Paragraph(str(spill_data.get('time')), body_style)],
            [Paragraph("<b>Spill Coordinates:</b>", body_style), Paragraph(f"{spill_data.get('lat'):.4f}°, {spill_data.get('lon'):.4f}°", body_style),
             Paragraph("<b>Detection Confidence:</b>", body_style), Paragraph(f"{(spill_data.get('confidence', 0) * 100):.1f}%", body_style)],
            [Paragraph("<b>Estimated Area:</b>", body_style), Paragraph(f"{spill_data.get('area', 0):.2f} km²", body_style),
             Paragraph("<b>Satellite Sensor:</b>", body_style), Paragraph("Sentinel-1 C-band SAR", body_style)]
        ]

        t_inc = Table(inc_data, colWidths=[1.5*inch, 2.0*inch, 1.5*inch, 2.0*inch])
        t_inc.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#F5F3FF')),
            ('ALIGN', (0,0), (-1,-1), 'LEFT'),
            ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
            ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#DDD6FE')),
            ('TOPPADDING', (0,0), (-1,-1), 6),
            ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ]))
        elements.append(t_inc)
        elements.append(Spacer(1, 15))

        # 2. Backward Drift Simulation Section
        elements.append(Paragraph("2. Backward Ocean Drift & Origin Analysis", section_heading))
        drift_data = [
            [Paragraph("<b>Estimated Origin Center:</b>", body_style), Paragraph(f"{origin_data.get('origin_lat', 0):.4f}°, {origin_data.get('origin_lon', 0):.4f}°", body_style)],
            [Paragraph("<b>Probabilistic Origin Radius:</b>", body_style), Paragraph(f"{origin_data.get('radius_km', 0):.1f} km", body_style)],
            [Paragraph("<b>Hydrodynamic Model Used:</b>", body_style), Paragraph("Lagrangian Backward Step (Wind Drag + Surface Current)", body_style)]
        ]

        t_drift = Table(drift_data, colWidths=[2.2*inch, 4.8*inch])
        t_drift.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#F8FAFC')),
            ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
            ('TOPPADDING', (0,0), (-1,-1), 6),
            ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ]))
        elements.append(t_drift)
        elements.append(Spacer(1, 15))

        # 3. Suspect Ranking Section
        elements.append(Paragraph("3. Ranked Suspect Vessels & Evidence Summary", section_heading))
        
        suspect_rows = [
            [Paragraph("Rank", cell_header_style), 
             Paragraph("Vessel Name", cell_header_style), 
             Paragraph("Attribution Score", cell_header_style), 
             Paragraph("Evidence & AIS Telemetry Audit", cell_header_style)]
        ]

        for s in suspects:
            score_pct = f"{(s.get('total_score', 0) * 100):.0f}%"
            evidence_text = s.get('evidence', 'No evidence summary')
            v_name = s.get('vessel_name', f"Vessel #{s.get('vessel_id')}")

            suspect_rows.append([
                Paragraph(f"<b>#{s.get('rank')}</b>", body_style),
                Paragraph(f"<b>{v_name}</b>", body_style),
                Paragraph(f"<font color='#4A2A9E'><b>{score_pct}</b></font>", body_style),
                Paragraph(evidence_text, body_style)
            ])

        t_suspects = Table(suspect_rows, colWidths=[0.6*inch, 1.8*inch, 1.2*inch, 3.4*inch])
        t_suspects.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#4A2A9E')),
            ('ALIGN', (0,0), (-1,-1), 'LEFT'),
            ('VALIGN', (0,0), (-1,-1), 'TOP'),
            ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
            ('TOPPADDING', (0,0), (-1,-1), 6),
            ('BOTTOMPADDING', (0,0), (-1,-1), 6),
            ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor('#F8FAFC')])
        ]))
        elements.append(t_suspects)
        elements.append(Spacer(1, 20))

        # Footer Certification Notice
        elements.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#E2E8F0'), spaceAfter=10))
        cert_style = ParagraphStyle(
            'CertNotice',
            parent=styles['Normal'],
            fontName='Helvetica-Oblique',
            fontSize=8,
            leading=10,
            textColor=colors.HexColor('#94A3B8'),
            alignment=1
        )
        elements.append(Paragraph("This document is automatically compiled by the Oil Spill Detective Decision Support System. Information herein is generated from SAR satellite imagery analysis, hydro-drift modeling, and AIS vessel tracking logs.", cert_style))

        # Build Document
        doc.build(elements)
        return file_path
