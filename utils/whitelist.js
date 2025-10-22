import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const whitelistPath = path.join(__dirname, '../data/whitelist.json');

export function getWhitelist() {
  try {
    return fs.readJsonSync(whitelistPath);
  } catch (error) {
    return { users: [], roles: [] };
  }
}

function saveWhitelist(data) {
  fs.writeJsonSync(whitelistPath, data, { spaces: 2 });
}

export function isWhitelisted(member) {
  const whitelist = getWhitelist();
  
  if (whitelist.users && whitelist.users.includes(member.id)) {
    return true;
  }
  
  if (whitelist.roles && member.roles.cache.some(role => whitelist.roles.includes(role.id))) {
    return true;
  }
  
  if (member.permissions.has('Administrator')) {
    return true;
  }
  
  return false;
}

export function addUserToWhitelist(userId) {
  const whitelist = getWhitelist();
  if (!whitelist.users) whitelist.users = [];
  
  if (!whitelist.users.includes(userId)) {
    whitelist.users.push(userId);
    saveWhitelist(whitelist);
    return true;
  }
  return false;
}

export function removeUserFromWhitelist(userId) {
  const whitelist = getWhitelist();
  if (!whitelist.users) return false;
  
  const index = whitelist.users.indexOf(userId);
  if (index > -1) {
    whitelist.users.splice(index, 1);
    saveWhitelist(whitelist);
    return true;
  }
  return false;
}

export function addRoleToWhitelist(roleId) {
  const whitelist = getWhitelist();
  if (!whitelist.roles) whitelist.roles = [];
  
  if (!whitelist.roles.includes(roleId)) {
    whitelist.roles.push(roleId);
    saveWhitelist(whitelist);
    return true;
  }
  return false;
}

export function removeRoleFromWhitelist(roleId) {
  const whitelist = getWhitelist();
  if (!whitelist.roles) return false;
  
  const index = whitelist.roles.indexOf(roleId);
  if (index > -1) {
    whitelist.roles.splice(index, 1);
    saveWhitelist(whitelist);
    return true;
  }
  return false;
}
