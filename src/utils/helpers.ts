import { Gender, Employee } from '../types';

export function formatDate(dateStr?: string): string {
  if (!dateStr) return '—';
  // Handles YYYY-MM-DD or ISO strings
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  } catch {
    return dateStr;
  }
}

export function formatCurrencyVND(amount?: number): string {
  if (amount === undefined || amount === null) return '0 VNĐ';
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
}

export function calculateAge(dobStr?: string): number {
  if (!dobStr) return 0;
  const dob = new Date(dobStr);
  if (isNaN(dob.getTime())) return 0;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

/**
 * Calculates retirement timeline under Vietnamese Labor Code regulations:
 * Standard retirement age: Men = 62 years old, Women = 60 years old (gradual roadmap).
 */
export function calculateRetirementInfo(dobStr: string, gender: Gender) {
  if (!dobStr) {
    return {
      retirementAge: 62,
      expectedRetirementDate: '—',
      monthsRemaining: 999,
      alertMilestone: 'BÌNH_THƯỜNG' as const,
      status: 'DANG_CONG_TAC' as const,
    };
  }

  const dob = new Date(dobStr);
  const retirementAge = gender === 'Nam' ? 62 : 60;
  
  const expectedDate = new Date(dob);
  expectedDate.setFullYear(expectedDate.getFullYear() + retirementAge);

  const today = new Date();
  const diffTime = expectedDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const monthsRemaining = Math.floor(diffDays / 30.4375);

  let alertMilestone: '60 THÁNG' | '36 THÁNG' | '24 THÁNG' | '12 THÁNG' | '6 THÁNG' | '3 THÁNG' | 'BÌNH_THƯỜNG' = 'BÌNH_THƯỜNG';
  let status: 'DANG_CONG_TAC' | 'SAP_NGHI_HUU' | 'DA_RA_QUYET_DINH' | 'DA_NGHI_HUU' = 'DANG_CONG_TAC';

  if (monthsRemaining <= 0) {
    status = 'DA_NGHI_HUU';
  } else if (monthsRemaining <= 3) {
    alertMilestone = '3 THÁNG';
    status = 'SAP_NGHI_HUU';
  } else if (monthsRemaining <= 6) {
    alertMilestone = '6 THÁNG';
    status = 'SAP_NGHI_HUU';
  } else if (monthsRemaining <= 12) {
    alertMilestone = '12 THÁNG';
    status = 'SAP_NGHI_HUU';
  } else if (monthsRemaining <= 24) {
    alertMilestone = '24 THÁNG';
    status = 'SAP_NGHI_HUU';
  } else if (monthsRemaining <= 36) {
    alertMilestone = '36 THÁNG';
    status = 'SAP_NGHI_HUU';
  } else if (monthsRemaining <= 60) {
    alertMilestone = '60 THÁNG';
    status = 'SAP_NGHI_HUU';
  }

  const expectedFormatted = `${String(expectedDate.getDate()).padStart(2, '0')}/${String(expectedDate.getMonth() + 1).padStart(2, '0')}/${expectedDate.getFullYear()}`;

  return {
    retirementAge,
    expectedRetirementDate: expectedFormatted,
    monthsRemaining,
    alertMilestone,
    status,
  };
}

export function downloadCSV(filename: string, rows: string[][]) {
  const processRow = (row: string[]) => {
    return row.map(val => {
      let finalVal = val ? val.toString().replace(/"/g, '""') : '';
      if (finalVal.search(/("|,|\n)/g) >= 0) {
        finalVal = `"${finalVal}"`;
      }
      return finalVal;
    }).join(',');
  };

  const csvContent = '\uFEFF' + rows.map(processRow).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
