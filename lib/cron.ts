import cron from 'node-cron';
import { checkAllCertificates } from './check-certificates';

const CRON_SCHEDULE = '0 0 * * *';
let cronStarted = false;

export function startCronJob() {
  if (cronStarted) {
    console.log('Cron job já está rodando');
    return;
  }

  console.log('Iniciando cron job para verificação de certificados...');
  console.log(`Agendamento: Diariamente à meia-noite (${CRON_SCHEDULE})`);

  cron.schedule(CRON_SCHEDULE, async () => {
    console.log('Executando verificação automática de certificados...');
    
    try {
      await checkAllCertificates();
    } catch (error) {
      console.error('Erro ao executar verificação automática:', error);
    }
  });

  cronStarted = true;
  console.log('Cron job configurado com sucesso!');
}
