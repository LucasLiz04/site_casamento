export interface Invitation {
  token: string;
  displayName: string;
  inviteCount: number;
}

export const invitations: Invitation[] = [
  {
    token: "wanderlei-coutinho-esposa",
    displayName: "Wanderlei Coutinho e Esposa",
    inviteCount: 2,
  },
  {
    token: "vitor-ullmann-esposa",
    displayName: "Vitor Ullmann e Esposa",
    inviteCount: 2,
  },
  {
    token: "everaldo-carlos-coutinho-junior",
    displayName: "Everaldo Carlos Coutinho Junior",
    inviteCount: 1,
  },
  {
    token: "arlene-vasques",
    displayName: "Arlene Vasques",
    inviteCount: 1,
  },
  {
    token: "lucas-segovia-esposa",
    displayName: "Lucas Segóvia e Esposa",
    inviteCount: 2,
  },
  {
    token: "marcus-ferreira",
    displayName: "Marcus Ferreira",
    inviteCount: 1,
  },
  {
    token: "gustavo-pinheiro-fujinohara",
    displayName: "Gustavo Pinheiro Fujinohara",
    inviteCount: 1,
  },
  {
    token: "joao-pedro-martins-montera",
    displayName: "João Pedro Martins Montera",
    inviteCount: 1,
  },
  {
    token: "diego-albertino",
    displayName: "Diego Albertino",
    inviteCount: 1,
  },
  {
    token: "maykon-ferreira",
    displayName: "Maykon Ferreira",
    inviteCount: 1,
  },
  {
    token: "anderson-vinicius-bucker",
    displayName: "Anderson Vinicius Bucker",
    inviteCount: 1,
  },
  {
    token: "geraldino-rocha",
    displayName: "Geraldino Rocha",
    inviteCount: 2,
  },
  {
    token: "valdivino-rocha",
    displayName: "Valdivino Rocha",
    inviteCount: 3,
  },
  {
    token: "valeria-da-silva-rocha",
    displayName: "Valéria da Silva Rocha",
    inviteCount: 2,
  },
  {
    token: "elisandra-da-silva-rocha",
    displayName: "Elisandra da Silva Rocha",
    inviteCount: 2,
  },
  {
    token: "lidia-rocha",
    displayName: "Lidia Rocha",
    inviteCount: 6,
  },
  {
    token: "eder-da-silva-rocha",
    displayName: "Eder da Silva Rocha",
    inviteCount: 4,
  },
  {
    token: "valdir-pereira-liz",
    displayName: "Valdir Pereira Liz",
    inviteCount: 3,
  },
  {
    token: "lauro-pereira-liz",
    displayName: "Lauro Pereira Liz",
    inviteCount: 10,
  },
  {
    token: "erotide-pereira-liz",
    displayName: "Erotide Pereira Liz",
    inviteCount: 2,
  },
  {
    token: "ademar-pereira-liz",
    displayName: "Ademar Pereira Liz",
    inviteCount: 2,
  },
];

export const findInvitationByToken = (token?: string) =>
  invitations.find((invitation) => invitation.token === token);
