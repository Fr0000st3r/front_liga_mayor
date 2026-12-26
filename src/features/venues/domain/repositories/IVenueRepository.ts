import { Venue } from '../entities/Venue'

export interface IVenueRepository {
  getVenues?(token: string): Promise<Venue[]>
  createVenue(
    addressOrLeagueId: string | number,
    addressOrToken: string,
    tokenOrLocationUrl?: string,
    locationUrl?: string
  ): Promise<Venue>
}
