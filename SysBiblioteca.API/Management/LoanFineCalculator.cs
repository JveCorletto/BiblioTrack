using SysBiblioteca.API.Models.PRS;

namespace SysBiblioteca.API.Management
{
    internal static class LoanFineCalculator
    {
        private const decimal DailyRate = 0.50m;

        internal static bool TryCalculate(Prestamos? loan, DateTime today,
            out int overdueDays, out decimal amount)
        {
            overdueDays = 0;
            amount = 0m;

            if (loan == null || loan.Entregado != true || loan.Finalizado != false ||
                !loan.FechaPrestamo.HasValue || !loan.DiasPrestamo.HasValue || loan.DiasPrestamo.Value < 0)
                return false;

            DateTime dueDate = loan.FechaPrestamo.Value.Date.AddDays(loan.DiasPrestamo.Value);
            overdueDays = Math.Max(0, (today.Date - dueDate).Days);
            amount = overdueDays * DailyRate;
            return true;
        }
    }
}
