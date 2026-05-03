/**
 * EmailTemplate.js
 * High-end minimalist HTML email — legal/banking aesthetic.
 * Compatible with major email clients (inline styles only).
 */

function generateEmailHTML(contract, daysLeft, intervalLabel) {
  const urgencyColor = daysLeft <= 1 ? '#C0392B' : daysLeft <= 7 ? '#B7760D' : '#1A5C2A';
  const urgencyBg = daysLeft <= 1 ? '#FDF0EE' : daysLeft <= 7 ? '#FDF8EE' : '#F0F7F2';
  const urgencyBorder = daysLeft <= 1 ? '#E8B4AF' : daysLeft <= 7 ? '#E8D9AF' : '#AECFBC';

  const expiryFormatted = new Date(contract.expiryDate).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });

  const issuedDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  });

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Contract Expiry Notice</title>
</head>
<body style="margin:0;padding:0;background:#F4F4F2;font-family:'Georgia',serif;">

  <!-- Wrapper -->
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F4F4F2;padding:48px 0;">
    <tr>
      <td align="center">
        <table width="620" cellpadding="0" cellspacing="0" border="0" style="background:#FFFFFF;border:1px solid #D0CFC9;">

          <!-- Header Bar -->
          <tr>
            <td style="background:#0A0A0A;padding:28px 40px;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td>
                    <p style="margin:0;color:#FFFFFF;font-family:'Georgia',serif;font-size:11px;letter-spacing:3px;text-transform:uppercase;">Contract Intelligence System</p>
                    <p style="margin:4px 0 0 0;color:#999999;font-family:'Georgia',serif;font-size:10px;letter-spacing:1.5px;">Automated Compliance Notice</p>
                  </td>
                  <td align="right">
                    <p style="margin:0;color:#555555;font-family:'Courier New',monospace;font-size:10px;">REF: CIS-${Date.now().toString(36).toUpperCase()}</p>
                    <p style="margin:4px 0 0 0;color:#555555;font-family:'Courier New',monospace;font-size:10px;">IST ${issuedDate}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Urgency Banner -->
          <tr>
            <td style="background:${urgencyBg};border-top:3px solid ${urgencyColor};border-bottom:1px solid ${urgencyBorder};padding:16px 40px;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td>
                    <p style="margin:0;color:${urgencyColor};font-family:'Georgia',serif;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-weight:bold;">
                      ⚠ ${intervalLabel.toUpperCase()} NOTICE — CONTRACT EXPIRY
                    </p>
                  </td>
                  <td align="right">
                    <p style="margin:0;color:${urgencyColor};font-family:'Courier New',monospace;font-size:22px;font-weight:bold;">${daysLeft} ${daysLeft === 1 ? 'Day' : 'Days'}</p>
                    <p style="margin:2px 0 0 0;color:${urgencyColor};font-family:'Georgia',serif;font-size:9px;letter-spacing:1px;text-transform:uppercase;">Remaining</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:40px 40px 24px 40px;">
              <p style="margin:0 0 24px 0;color:#1A1A1A;font-family:'Georgia',serif;font-size:14px;line-height:1.7;">
                This is a formal automated notice issued by the Contract Intelligence System on behalf of your organisation. The contractual agreement detailed herein is approaching its expiration date and requires your immediate attention.
              </p>

              <!-- Contract Details Card -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #D0CFC9;background:#FAFAF8;margin-bottom:24px;">
                <tr>
                  <td style="padding:14px 20px;border-bottom:1px solid #E8E6E0;background:#F4F4F2;">
                    <p style="margin:0;color:#0A0A0A;font-family:'Georgia',serif;font-size:10px;letter-spacing:2.5px;text-transform:uppercase;font-weight:bold;">Contract Details</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:0;">
                    <table width="100%" cellpadding="0" cellspacing="0" border="0">

                      <tr>
                        <td style="padding:14px 20px;border-bottom:1px solid #EDECE8;width:40%;">
                          <p style="margin:0;color:#888888;font-family:'Georgia',serif;font-size:10px;letter-spacing:1.5px;text-transform:uppercase;">Agreement Name</p>
                        </td>
                        <td style="padding:14px 20px;border-bottom:1px solid #EDECE8;">
                          <p style="margin:0;color:#0A0A0A;font-family:'Georgia',serif;font-size:13px;font-weight:bold;">${escapeHtml(contract.name)}</p>
                        </td>
                      </tr>

                      <tr style="background:#FAFAF8;">
                        <td style="padding:14px 20px;border-bottom:1px solid #EDECE8;">
                          <p style="margin:0;color:#888888;font-family:'Georgia',serif;font-size:10px;letter-spacing:1.5px;text-transform:uppercase;">Vendor / Party</p>
                        </td>
                        <td style="padding:14px 20px;border-bottom:1px solid #EDECE8;">
                          <p style="margin:0;color:#1A1A1A;font-family:'Georgia',serif;font-size:13px;">${escapeHtml(contract.vendor)}</p>
                        </td>
                      </tr>

                      <tr>
                        <td style="padding:14px 20px;border-bottom:1px solid #EDECE8;">
                          <p style="margin:0;color:#888888;font-family:'Georgia',serif;font-size:10px;letter-spacing:1.5px;text-transform:uppercase;">Vendor Contact</p>
                        </td>
                        <td style="padding:14px 20px;border-bottom:1px solid #EDECE8;">
                          <p style="margin:0;color:#1A1A1A;font-family:'Courier New',monospace;font-size:12px;">${escapeHtml(contract.vendorEmail)}</p>
                        </td>
                      </tr>

                      ${contract.category ? `
                      <tr style="background:#FAFAF8;">
                        <td style="padding:14px 20px;border-bottom:1px solid #EDECE8;">
                          <p style="margin:0;color:#888888;font-family:'Georgia',serif;font-size:10px;letter-spacing:1.5px;text-transform:uppercase;">Category</p>
                        </td>
                        <td style="padding:14px 20px;border-bottom:1px solid #EDECE8;">
                          <p style="margin:0;color:#1A1A1A;font-family:'Georgia',serif;font-size:13px;">${escapeHtml(contract.category)}</p>
                        </td>
                      </tr>` : ''}

                      ${contract.value ? `
                      <tr>
                        <td style="padding:14px 20px;border-bottom:1px solid #EDECE8;">
                          <p style="margin:0;color:#888888;font-family:'Georgia',serif;font-size:10px;letter-spacing:1.5px;text-transform:uppercase;">Contract Value</p>
                        </td>
                        <td style="padding:14px 20px;border-bottom:1px solid #EDECE8;">
                          <p style="margin:0;color:#1A1A1A;font-family:'Courier New',monospace;font-size:14px;font-weight:bold;">${escapeHtml(contract.value)}</p>
                        </td>
                      </tr>` : ''}

                      <tr style="background:${urgencyBg};">
                        <td style="padding:16px 20px;">
                          <p style="margin:0;color:${urgencyColor};font-family:'Georgia',serif;font-size:10px;letter-spacing:1.5px;text-transform:uppercase;font-weight:bold;">Expiry Date (IST)</p>
                        </td>
                        <td style="padding:16px 20px;">
                          <p style="margin:0;color:${urgencyColor};font-family:'Courier New',monospace;font-size:16px;font-weight:bold;">${expiryFormatted}</p>
                        </td>
                      </tr>

                    </table>
                  </td>
                </tr>
              </table>

              <!-- Action Required -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-left:3px solid #0A0A0A;background:#F8F8F6;margin-bottom:28px;">
                <tr>
                  <td style="padding:20px 24px;">
                    <p style="margin:0 0 8px 0;color:#0A0A0A;font-family:'Georgia',serif;font-size:10px;letter-spacing:2px;text-transform:uppercase;font-weight:bold;">Action Required</p>
                    <p style="margin:0;color:#333333;font-family:'Georgia',serif;font-size:13px;line-height:1.7;">
                      Please initiate the contract renewal or termination process immediately. Failure to act before the expiry date may result in service discontinuation, legal implications, or automatic rollover under legacy terms. Contact your legal and procurement teams without delay.
                    </p>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 8px 0;color:#888888;font-family:'Georgia',serif;font-size:11px;line-height:1.6;">
                This notice has been automatically generated and dispatched by the Contract Intelligence &amp; Automation System. No human review has occurred prior to transmission. For system queries, contact your system administrator.
              </p>
            </td>
          </tr>

          <!-- Divider -->
          <tr>
            <td style="padding:0 40px;">
              <hr style="border:none;border-top:1px solid #D0CFC9;margin:0;" />
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:24px 40px 32px 40px;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td>
                    <p style="margin:0;color:#AAAAAA;font-family:'Georgia',serif;font-size:10px;letter-spacing:1px;">CONTRACT INTELLIGENCE SYSTEM</p>
                    <p style="margin:4px 0 0 0;color:#CCCCCC;font-family:'Georgia',serif;font-size:9px;">Automated Notice · Do Not Reply</p>
                  </td>
                  <td align="right">
                    <p style="margin:0;color:#CCCCCC;font-family:'Courier New',monospace;font-size:9px;">Confidential &amp; Proprietary</p>
                    <p style="margin:4px 0 0 0;color:#CCCCCC;font-family:'Courier New',monospace;font-size:9px;">Indian Standard Time (IST, UTC+5:30)</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Bottom Bar -->
          <tr>
            <td style="background:#0A0A0A;padding:10px 40px;">
              <p style="margin:0;color:#444444;font-family:'Courier New',monospace;font-size:9px;text-align:center;letter-spacing:1px;">
                GENERATED BY CONTRACT INTELLIGENCE SYSTEM · ${new Date().getFullYear()} · ALL RIGHTS RESERVED
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>

</body>
</html>`;
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

module.exports = { generateEmailHTML };
