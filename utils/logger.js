const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function getTimestamp() {
  const now = new Date();
  return now.toLocaleString('sr-RS', { 
    hour: '2-digit', 
    minute: '2-digit', 
    second: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

const logger = {
  info: (...args) => {
    console.log(
      `${colors.cyan}[INFO]${colors.reset}`,
      `${colors.bright}[${getTimestamp()}]${colors.reset}`,
      ...args
    );
  },
  
  success: (...args) => {
    console.log(
      `${colors.green}[SUCCESS]${colors.reset}`,
      `${colors.bright}[${getTimestamp()}]${colors.reset}`,
      ...args
    );
  },
  
  warn: (...args) => {
    console.log(
      `${colors.yellow}[WARN]${colors.reset}`,
      `${colors.bright}[${getTimestamp()}]${colors.reset}`,
      ...args
    );
  },
  
  error: (...args) => {
    console.log(
      `${colors.red}[ERROR]${colors.reset}`,
      `${colors.bright}[${getTimestamp()}]${colors.reset}`,
      ...args
    );
  },
  
  debug: (...args) => {
    console.log(
      `${colors.magenta}[DEBUG]${colors.reset}`,
      `${colors.bright}[${getTimestamp()}]${colors.reset}`,
      ...args
    );
  }
};

module.exports = { logger };
