import type { PG, OccupancyType } from './types';
import { getEffectiveMinPrice, hasAcOption, hasNonAcOption } from './pgFilters';

interface ExportComparePDFOptions {
  pgs: PG[];
  allAmenities: string[];
}

export async function exportComparisonToPDF({ pgs, allAmenities }: ExportComparePDFOptions): Promise<void> {
  if (!pgs || pgs.length === 0) {
    throw new Error('No properties selected for comparison');
  }

  // Lazy-load jsPDF and html2canvas dynamically
  const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
    import('jspdf'),
    import('html2canvas'),
  ]);

  const sharingTypes: { key: OccupancyType; label: string }[] = [
    { key: 'sharing1', label: 'Single Room' },
    { key: 'sharing2', label: 'Double Sharing' },
    { key: 'sharing3', label: 'Triple Sharing' },
    { key: 'sharing4', label: 'Four Sharing' },
  ];

  // Create an offscreen render container optimized for landscape A4 (approx 1120px wide)
  const container = document.createElement('div');
  container.id = 'pdf-comparison-render-container';
  container.style.position = 'fixed';
  container.style.top = '-99999px';
  container.style.left = '-99999px';
  container.style.width = '1120px';
  container.style.backgroundColor = '#ffffff';
  container.style.padding = '32px';
  container.style.fontFamily = 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  container.style.color = '#0f172a';
  container.style.boxSizing = 'border-box';

  const colWidthPct = Math.floor(75 / pgs.length);

  container.innerHTML = `
    <div style="margin-bottom: 24px; border-bottom: 2px solid #e2e8f0; padding-bottom: 16px;">
      <div style="display: flex; justify-content: space-between; align-items: flex-end;">
        <div>
          <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #4f46e5; letter-spacing: 0.05em;">PG-VERIF Accommodation Matrix</span>
          <h1 style="font-size: 24px; font-weight: 800; color: #0f172a; margin: 4px 0 0 0;">Property Comparison Report</h1>
        </div>
        <div style="text-align: right; font-size: 11px; color: #64748b;">
          <div>Generated on: <strong>${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</strong></div>
          <div>Properties compared: <strong>${pgs.length}</strong></div>
        </div>
      </div>
    </div>

    <table style="width: 100%; border-collapse: collapse; font-size: 12px; table-layout: fixed;">
      <thead>
        <tr style="background-color: #f8fafc; border-bottom: 2px solid #cbd5e1;">
          <th style="width: 25%; padding: 12px; text-align: left; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #475569;">
            Specification
          </th>
          ${pgs
            .map((pg) => {
              const minPrice = getEffectiveMinPrice(pg);
              return `
              <th style="width: ${colWidthPct}%; padding: 12px; text-align: left; vertical-align: top; border-left: 1px solid #e2e8f0;">
                <div style="font-size: 14px; font-weight: 700; color: #0f172a;">${pg.name}</div>
                <div style="font-size: 11px; color: #64748b; margin-top: 2px;">📍 ${pg.city}</div>
                <div style="font-size: 14px; font-weight: 800; color: #4f46e5; margin-top: 6px;">
                  ₹${minPrice.toLocaleString('en-IN')}<span style="font-size: 10px; font-weight: 500; color: #64748b;"> /mo</span>
                </div>
              </th>
            `;
            })
            .join('')}
        </tr>
      </thead>
      <tbody>
        <!-- Verification -->
        <tr style="border-bottom: 1px solid #f1f5f9;">
          <td style="padding: 10px 12px; font-weight: 600; color: #334155; background-color: #fcfdfe;">Verification</td>
          ${pgs
            .map(
              (pg) => `
            <td style="padding: 10px 12px; border-left: 1px solid #f1f5f9;">
              ${
                pg.status === 'verified'
                  ? '<span style="color: #059669; font-weight: 700;">✓ Verified</span>'
                  : '<span style="color: #64748b;">Pending</span>'
              }
            </td>
          `
            )
            .join('')}
        </tr>

        <!-- Gender -->
        <tr style="border-bottom: 1px solid #f1f5f9;">
          <td style="padding: 10px 12px; font-weight: 600; color: #334155; background-color: #fcfdfe;">Gender Preference</td>
          ${pgs
            .map(
              (pg) => `
            <td style="padding: 10px 12px; border-left: 1px solid #f1f5f9; text-transform: capitalize; font-weight: 500;">
              ${pg.gender === 'male' ? 'Boys PG' : pg.gender === 'female' ? 'Girls PG' : 'Unisex'}
            </td>
          `
            )
            .join('')}
        </tr>

        <!-- Ratings -->
        <tr style="border-bottom: 1px solid #f1f5f9;">
          <td style="padding: 10px 12px; font-weight: 600; color: #334155; background-color: #fcfdfe;">Rating & Reviews</td>
          ${pgs
            .map(
              (pg) => `
            <td style="padding: 10px 12px; border-left: 1px solid #f1f5f9;">
              ${
                pg.ratings && pg.ratings.average > 0
                  ? `<span style="font-weight: 700; color: #d97706;">★ ${pg.ratings.average.toFixed(1)}</span> <span style="font-size: 11px; color: #64748b;">(${pg.ratings.totalReviews} reviews)</span>`
                  : '<span style="color: #94a3b8;">No reviews yet</span>'
              }
            </td>
          `
            )
            .join('')}
        </tr>

        <!-- AC / Non-AC -->
        <tr style="border-bottom: 1px solid #f1f5f9;">
          <td style="padding: 10px 12px; font-weight: 600; color: #334155; background-color: #fcfdfe;">AC / Non-AC Options</td>
          ${pgs
            .map((pg) => {
              const hasAc = hasAcOption(pg.pricing);
              const hasNonAc = hasNonAcOption(pg.pricing);
              return `
              <td style="padding: 10px 12px; border-left: 1px solid #f1f5f9; line-height: 1.5;">
                <div>${hasAc ? '✓ AC Available' : '— No AC'}</div>
                <div>${hasNonAc ? '✓ Non-AC Available' : '— No Non-AC'}</div>
              </td>
            `;
            })
            .join('')}
        </tr>

        <!-- Section: AC Pricing -->
        <tr style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0;">
          <td colspan="${pgs.length + 1}" style="padding: 8px 12px; font-size: 10px; font-weight: 700; text-transform: uppercase; color: #475569; letter-spacing: 0.05em;">
            AC Pricing by Sharing Type
          </td>
        </tr>
        ${sharingTypes
          .map(
            ({ key, label }) => `
          <tr style="border-bottom: 1px solid #f1f5f9;">
            <td style="padding: 8px 12px 8px 24px; font-weight: 500; color: #475569; background-color: #fcfdfe;">${label}</td>
            ${pgs
              .map((pg) => {
                const price = pg.pricing?.ac?.[key];
                return `
                <td style="padding: 8px 12px; border-left: 1px solid #f1f5f9; font-weight: 600; color: #0f172a;">
                  ${price ? `₹${price.toLocaleString('en-IN')}` : '<span style="color: #cbd5e1; font-weight: normal;">—</span>'}
                </td>
              `;
              })
              .join('')}
          </tr>
        `
          )
          .join('')}

        <!-- Section: Non-AC Pricing -->
        <tr style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0;">
          <td colspan="${pgs.length + 1}" style="padding: 8px 12px; font-size: 10px; font-weight: 700; text-transform: uppercase; color: #475569; letter-spacing: 0.05em;">
            Non-AC Pricing by Sharing Type
          </td>
        </tr>
        ${sharingTypes
          .map(
            ({ key, label }) => `
          <tr style="border-bottom: 1px solid #f1f5f9;">
            <td style="padding: 8px 12px 8px 24px; font-weight: 500; color: #475569; background-color: #fcfdfe;">${label}</td>
            ${pgs
              .map((pg) => {
                const price = pg.pricing?.nonAc?.[key];
                return `
                <td style="padding: 8px 12px; border-left: 1px solid #f1f5f9; font-weight: 600; color: #0f172a;">
                  ${price ? `₹${price.toLocaleString('en-IN')}` : '<span style="color: #cbd5e1; font-weight: normal;">—</span>'}
                </td>
              `;
              })
              .join('')}
          </tr>
        `
          )
          .join('')}

        <!-- Terms -->
        <tr style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0;">
          <td colspan="${pgs.length + 1}" style="padding: 8px 12px; font-size: 10px; font-weight: 700; text-transform: uppercase; color: #475569; letter-spacing: 0.05em;">
            Terms & Meal Service
          </td>
        </tr>
        <tr style="border-bottom: 1px solid #f1f5f9;">
          <td style="padding: 10px 12px; font-weight: 600; color: #334155; background-color: #fcfdfe;">Security Deposit</td>
          ${pgs
            .map(
              (pg) => `
            <td style="padding: 10px 12px; border-left: 1px solid #f1f5f9; font-weight: 500;">
              ${pg.deposit ? `₹${pg.deposit.toLocaleString('en-IN')}` : 'Contact for info'}
            </td>
          `
            )
            .join('')}
        </tr>
        <tr style="border-bottom: 1px solid #f1f5f9;">
          <td style="padding: 10px 12px; font-weight: 600; color: #334155; background-color: #fcfdfe;">Notice Period</td>
          ${pgs
            .map(
              (pg) => `
            <td style="padding: 10px 12px; border-left: 1px solid #f1f5f9; font-weight: 500;">
              ${pg.noticePeriod || '1 Month'}
            </td>
          `
            )
            .join('')}
        </tr>
        <tr style="border-bottom: 1px solid #f1f5f9;">
          <td style="padding: 10px 12px; font-weight: 600; color: #334155; background-color: #fcfdfe;">Food Availability</td>
          ${pgs
            .map(
              (pg) => `
            <td style="padding: 10px 12px; border-left: 1px solid #f1f5f9;">
              ${
                pg.food?.available
                  ? `<span style="color: #059669; font-weight: 600;">Included ${pg.food.type ? `(${pg.food.type})` : ''}</span>`
                  : '<span style="color: #94a3b8;">Not Included</span>'
              }
            </td>
          `
            )
            .join('')}
        </tr>

        <!-- Amenities -->
        ${
          allAmenities.length > 0
            ? `
          <tr style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0;">
            <td colspan="${pgs.length + 1}" style="padding: 8px 12px; font-size: 10px; font-weight: 700; text-transform: uppercase; color: #475569; letter-spacing: 0.05em;">
              Amenities
            </td>
          </tr>
          ${allAmenities
            .map(
              (amenity) => `
            <tr style="border-bottom: 1px solid #f1f5f9;">
              <td style="padding: 8px 12px; font-weight: 500; color: #475569; background-color: #fcfdfe;">${amenity}</td>
              ${pgs
                .map((pg) => {
                  const hasAmenity = pg.amenities?.some(
                    (a) => a.trim().toLowerCase() === amenity.trim().toLowerCase()
                  );
                  return `
                  <td style="padding: 8px 12px; border-left: 1px solid #f1f5f9;">
                    ${hasAmenity ? '<span style="color: #059669; font-weight: 700;">✓</span>' : '<span style="color: #cbd5e1;">—</span>'}
                  </td>
                `;
                })
                .join('')}
            </tr>
          `
            )
            .join('')}
        `
            : ''
        }
      </tbody>
    </table>

    <div style="margin-top: 24px; padding-top: 12px; border-top: 1px solid #e2e8f0; font-size: 10px; color: #94a3b8; display: flex; justify-content: space-between;">
      <span>PG-VERIF Platform Report • Compare Accommodations</span>
      <span>Confidential & Proprietary • Valid at generation time</span>
    </div>
  `;

  document.body.appendChild(container);

  try {
    const canvas = await html2canvas(container, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
    });

    const imgData = canvas.toDataURL('image/png');
    // A4 landscape: 297mm x 210mm
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    const pdfWidth = 297;
    const pdfHeight = 210;
    const margin = 10;
    const contentWidth = pdfWidth - margin * 2;
    const contentHeight = (canvas.height * contentWidth) / canvas.width;

    if (contentHeight <= pdfHeight - margin * 2) {
      pdf.addImage(imgData, 'PNG', margin, margin, contentWidth, contentHeight);
    } else {
      // Multi-page handling if table is exceptionally tall
      let heightLeft = contentHeight;
      let position = margin;

      pdf.addImage(imgData, 'PNG', margin, position, contentWidth, contentHeight);
      heightLeft -= pdfHeight - margin * 2;

      while (heightLeft > 0) {
        position = position - (pdfHeight - margin * 2);
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', margin, position, contentWidth, contentHeight);
        heightLeft -= pdfHeight - margin * 2;
      }
    }

    const filename = `pg-comparison-${new Date().toISOString().slice(0, 10)}.pdf`;
    pdf.save(filename);
  } finally {
    if (document.body.contains(container)) {
      document.body.removeChild(container);
    }
  }
}
